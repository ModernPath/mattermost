# Performance Test Plan: AI-Powered Knowledge Base for Mattermost

This test plan defines the performance, load, and stress testing strategy for the AI-powered "Organizational Memory" system. It leverages existing Mattermost testing patterns, including Go benchmarks, the `/test` slash command infrastructure, and the `pgvector` environment.

## Project Overview
The system transforms real-time Mattermost data into a queryable knowledge base using LLMs for extraction and `pgvector` for semantic retrieval.

---

## Acceptance Criteria
- [ ] **Ingestion Latency**: 95% of messages must be processed (embedded and stored) within 2 seconds of the event.
- [ ] **Query Latency**: RAG-based "Ask your workspace" responses must return the first token within 1.5s and complete within 5s for 100 concurrent users.
- [ ] **Scalability**: System must handle a burst of 500 messages/second without dropping events (using backpressure/queuing).
- [ ] **Resource Efficiency**: Embedding workers must not exceed 80% CPU utilization under sustained load.
- [ ] **Accuracy under Load**: Citations must remain 100% accurate even when the vector database is under high concurrent read/write load.

---

## Test Cases

### TC-001: Real-time Message Ingestion Load
- **Description**: Verify the processing pipeline can handle sustained message volume from multiple active channels.
- **Preconditions**: Mattermost server running with `EnableTesting: true`. `pgvector` container active (`files/server/docker-compose.pgvector.yml`).
- **Test Steps**:
    1. Use the `/test setup` command logic from `files/server/channels/app/slashcommands/command_loadtest.go` to create 100 channels and 1,000 users.
    2. Inject 10,000 messages across these channels at a rate of 100 msgs/sec.
    3. Monitor the `processing workers` queue depth.
- **Expected Result**: Queue depth remains stable; all 10,000 messages are indexed in the vector database within 120 seconds.
- **Actual Files**: `files/server/channels/app/slashcommands/command_loadtest.go`, `files/server/docker-compose.pgvector.yml`

### TC-002: LLM Extraction Stress Test
- **Description**: Determine the breaking point of the LLM extraction layer (summaries, decisions).
- **Preconditions**: Mock LLM provider configured to simulate 500ms latency.
- **Test Steps**:
    1. Scale processing workers to 10 instances in Kubernetes.
    2. Flood the event listener with 1,000 concurrent "thread-complete" events (triggering summaries).
    3. Measure the time until the last summary is stored in Postgres.
- **Expected Result**: System handles the burst via the job scheduler (`files/server/channels/jobs/base_workers_test.go`) without crashing; all jobs eventually complete.
- **Actual Files**: `files/server/channels/jobs/base_workers_test.go`, `files/server/channels/app/helper_test.go`

### TC-003: Vector Search Benchmark (Semantic Retrieval)
- **Description**: Benchmark the latency of `pgvector` cosine similarity queries under concurrent load.
- **Preconditions**: Vector database populated with 1,000,000 message embeddings.
- **Test Steps**:
    1. Implement a Go benchmark similar to `files/server/platform/services/cache/lru_striped_bench_test.go`.
    2. Run 50 parallel goroutines performing semantic searches with random query vectors.
- **Expected Result**: Mean query latency < 200ms; 99th percentile < 500ms.
- **Actual Files**: `files/server/platform/services/cache/lru_striped_bench_test.go`, `files/server/docker-compose.pgvector.yml`

### TC-004: RAG Query Throughput (End-to-End)
- **Description**: Measure "Ask your workspace" capacity.
- **Preconditions**: 50,000 messages indexed.
- **Test Steps**:
    1. Use Playwright (`files/e2e-tests/playwright/playwright.config.ts`) to simulate 50 concurrent users asking natural language questions.
    2. Measure the time from "Send" to "Citation Rendered."
- **Expected Result**: No request timeouts; citations link correctly to original messages via `PostID`.
- **Actual Files**: `files/e2e-tests/playwright/playwright.config.ts`, `files/server/channels/api4/apitestlib.go`

### TC-005: Permission Filtering Performance
- **Description**: Test the overhead of respecting Mattermost ACLs during RAG retrieval.
- **Preconditions**: User belongs to 500 channels; total system has 10,000 channels.
- **Test Steps**:
    1. Execute a vector search that joins with the `ChannelMembers` table to filter results.
    2. Compare latency against a search without permission filtering.
- **Expected Result**: Permission filtering adds < 50ms overhead to the retrieval step.
- **Actual Files**: `files/server/channels/api4/permissions_test.go`, `files/server/channels/app/file_helper_test.go` (retention/access logic).

### TC-006: Incremental Processing Pipeline Backpressure
- **Description**: Verify system stability when the LLM API is throttled or down.
- **Preconditions**: Use `Mockery` generated mocks (`files/server/einterfaces/mocks/CloudJobInterface.go`) to return `RateLimitError`.
- **Test Steps**:
    1. Start ingestion at 50 msgs/sec.
    2. Trigger the mock to return 429 errors for 30 seconds.
    3. Observe retry logic and memory usage.
- **Expected Result**: Workers use exponential backoff; memory does not leak; processing resumes when mock error is removed.
- **Actual Files**: `files/server/einterfaces/mocks/CloudJobInterface.go`, `files/server/channels/jobs/base_workers_test.go`

### TC-007: Database Connection Saturation (Stress)
- **Description**: Stress the Postgres/pgvector connection pool during peak ingestion + peak querying.
- **Preconditions**: Max connections set to 100.
- **Test Steps**:
    1. Run TC-001 (Ingestion) and TC-004 (Querying) simultaneously.
    2. Monitor `sqlx` connection pool metrics.
- **Expected Result**: System handles connection queuing gracefully; no "too many clients" errors.
- **Actual Files**: `files/server/channels/api4/apitestlib.go` (SQL settings), `files/server/config/main_test.go`

### TC-008: Large File Extraction Benchmark
- **Description**: Benchmark extraction performance for 50MB+ PDF/Docx files.
- **Preconditions**: 100 large documents uploaded to Mattermost.
- **Test Steps**:
    1. Trigger the `docextractor` service (`files/server/platform/services/docextractor`).
    2. Measure CPU/Memory spikes during text chunking and embedding.
- **Expected Result**: Memory usage capped at 2GB per worker; no OOM (Out of Memory) kills.
- **Actual Files**: `files/server/platform/services/docextractor/docextractor.go` (implied), `files/server/channels/utils/file_test.go`

### TC-009: Cold Start / Cache Warming Performance
- **Description**: Measure performance of the first query after a system restart.
- **Preconditions**: Redis cache cleared.
- **Test Steps**:
    1. Restart the server.
    2. Immediately execute a "rolling summary" query for a high-volume channel.
- **Expected Result**: First query completes in < 10s (cache warming); subsequent queries < 2s.
- **Actual Files**: `files/server/platform/services/cache/provider_test.go`, `files/server/channels/store/localcachelayer/main_test.go`

### TC-010: Long-term Stability (Soak Test)
- **Description**: Ensure no memory leaks in the event listener over 24 hours.
- **Preconditions**: Production-like background traffic (1 msg/sec).
- **Test Steps**:
    1. Run the system for 24 hours.
    2. Monitor RSS memory of the Go process.
- **Expected Result**: Memory usage stabilizes within 4 hours and does not trend upward.
- **Actual Files**: `files/server/channels/app/app_test.go` (lifecycle management).

---

## Test Data
- **Sample Messages**: 1 million generated posts using `/test setup` with `fuzz=true`.
- **Vector Dimensions**: 1536 (OpenAI standard) or 1024 (Cohere).
- **Edge Cases**:
    - Messages with 16,000+ characters (max post size).
    - Channels with 50,000+ members (permission check stress).
    - Rapid-fire edits to the same message (race condition testing).
- **Error Scenarios**:
    - Vector DB connection timeout.
    - LLM API returning malformed JSON.
    - Database unique constraint violations on `PostID`.

---

## Verification Checklist
- [ ] Each test case has clear pass/fail criteria.
- [ ] Edge cases (max post size, large channels) are covered.
- [ ] Error handling (LLM downtime) is tested.
- [ ] Performance thresholds (latency/throughput) are defined.
- [ ] Memory/CPU usage is monitored during stress tests.

---

## Dependencies
1. **Pre-requisite**: Completion of `pgvector` schema migration and `docextractor` service.
2. **Infrastructure**: Kubernetes cluster with Prometheus/Grafana for metric collection.
3. **Tooling**: `Mockery` for simulating LLM failures.

---

## Sources
- `files/server/channels/app/slashcommands/command_loadtest.go` — Contains logic for bulk environment setup (teams, users, posts).
- `files/server/docker-compose.pgvector.yml` — Defines the vector database environment for testing.
- `files/server/channels/app/helper_test.go` — The `TestHelper` pattern for initializing the app context.
- `files/server/platform/services/cache/lru_striped_bench_test.go` — Example of high-concurrency Go benchmarking.
- `files/server/channels/jobs/base_workers_test.go` — Tests for asynchronous job scheduling and panic recovery.
- `files/server/channels/api4/apitestlib.go` — Framework for API integration tests and workspace isolation.
- `files/server/channels/api4/permissions_test.go` — Logic for validating access control and permission boundaries.
- `files/server/channels/utils/file_test.go` — Boundary testing for I/O and file size limits.
- `files/server/platform/services/cache/provider_test.go` — Unit tests for cache providers and lifecycle.
- `files/e2e-tests/playwright/playwright.config.ts` — Configuration for end-to-end browser-based load simulation.