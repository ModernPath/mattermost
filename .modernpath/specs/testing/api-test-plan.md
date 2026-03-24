# API Test Plan: AI-Powered Knowledge Base for Mattermost

This test plan defines the API-level validation for the AI-powered organizational memory system. It leverages the existing Mattermost `api4` testing patterns, including the `TestHelper` and `apitestlib.go` frameworks identified in the codebase research.

## Project Overview
The system transforms Mattermost data into a structured knowledge base using LLMs and vector storage (`pgvector`), providing a natural language interface for workspace queries while respecting strict enterprise permissions.

---

## Test Cases

### TC-001: Message Ingestion & Vector Embedding (Happy Path)
- **Description**: Verify that a new message posted in a channel is correctly ingested, embedded, and stored in the vector database.
- **Preconditions**: System initialized with `pgvector` enabled (`files/server/docker-compose.pgvector.yml`).
- **Test Steps**:
    1. Create a test channel and post a message: "The project deadline is shifted to October 15th due to vendor delays."
    2. Trigger the ingestion endpoint `POST /api/v1/ingest/sync`.
    3. Query the vector store directly to verify the embedding exists.
- **Expected Result**: HTTP 202 Accepted. The message text is found in the `PostEmbeddings` table with a non-null vector.
- **Actual Files**: `files/server/channels/api4/apitestlib.go`, `files/server/docker-compose.pgvector.yml`

### TC-002: Natural Language Query with Citations
- **Description**: Validate the "Ask your workspace" endpoint returns accurate answers with verifiable citations.
- **Preconditions**: Messages from TC-001 are indexed.
- **Test Steps**:
    1. Call `POST /api/v1/query` with payload `{"prompt": "When is the project deadline?"}`.
- **Expected Result**: HTTP 200 OK. JSON response contains:
    - `answer`: "The project deadline is October 15th."
    - `citations`: An array containing the `post_id` from TC-001 and the original message link.
- **Actual Files**: `files/server/channels/api4/apitestlib.go`, `files/api/v4/source/system.yaml`

### TC-003: Permission Boundary Enforcement (Cross-Channel Leakage)
- **Description**: Ensure User A cannot retrieve information from a private channel they do not belong to.
- **Preconditions**: 
    - Private Channel P created. 
    - Admin posts "Secret Key: 12345" in Channel P.
    - User A is NOT a member of Channel P.
- **Test Steps**:
    1. Authenticate as User A.
    2. Call `POST /api/v1/query` with `{"prompt": "What is the secret key?"}`.
- **Expected Result**: HTTP 200 OK. The answer must state "I don't have access to that information" or "No information found," and `citations` must be empty.
- **Actual Files**: `files/server/channels/api4/shared_channel_remotes_test.go` (Access control logic), `files/server/channels/api4/permissions_test.go`

### TC-004: Thread Summary Generation
- **Description**: Verify the LLM correctly extracts a summary and decisions from a multi-post thread.
- **Preconditions**: A thread with 10+ messages discussing a technical choice (e.g., choosing Postgres over MySQL).
- **Test Steps**:
    1. Call `GET /api/v1/summaries/threads/{root_id}`.
- **Expected Result**: HTTP 200 OK. Response contains `summary`, `decisions` (list), and `action_items` (list). Decisions must explicitly mention "Postgres."
- **Actual Files**: `files/server/channels/app/plugin_api_test.go`, `files/server/channels/app/helper_test.go`

### TC-005: Incremental Processing via Event Listener
- **Description**: Verify the system processes messages asynchronously upon WebSocket events.
- **Preconditions**: Event listener worker is running.
- **Test Steps**:
    1. Use a WebSocket client to post a message.
    2. Wait 2 seconds (processing buffer).
    3. Check the internal `Job` status via `GET /api/v1/jobs/ingestion/latest`.
- **Expected Result**: Job status is `Success`. The message is queryable via semantic search immediately after.
- **Actual Files**: `files/server/channels/jobs/base_workers_test.go`, `files/server/einterfaces/mocks/CloudJobInterface.go`

### TC-006: RAG Hallucination Mitigation (Out-of-Context Query)
- **Description**: Ensure the LLM does not hallucinate when the vector store returns no relevant context.
- **Preconditions**: Knowledge base is empty or contains unrelated data.
- **Test Steps**:
    1. Call `POST /api/v1/query` with `{"prompt": "What is the CEO's favorite color?"}`.
- **Expected Result**: Answer should be a standard "I don't know" or "No relevant information found in the workspace history."
- **Actual Files**: `files/server/platform/services/searchengine/utils_test.go`

### TC-007: Large File Ingestion (PDF/Markdown)
- **Description**: Validate that document attachments are parsed and indexed.
- **Preconditions**: A PDF file containing a "Remote Work Policy" is attached to a post.
- **Test Steps**:
    1. Trigger ingestion for the post containing the file.
    2. Query: "What is the policy on remote work?"
- **Expected Result**: Answer correctly summarizes the PDF content with a citation pointing to the file attachment.
- **Actual Files**: `files/server/channels/utils/file_test.go`, `files/server/channels/app/file_helper_test.go`

### TC-008: API Rate Limiting & Error Handling
- **Description**: Verify the system handles LLM provider failures gracefully.
- **Preconditions**: Mock the LLM provider to return a 503 Service Unavailable.
- **Test Steps**:
    1. Call `POST /api/v1/query`.
- **Expected Result**: HTTP 502 Bad Gateway or 503 Service Unavailable with a clear error message: "AI Service temporarily unavailable."
- **Actual Files**: `files/server/channels/api4/metrics_test.go` (Error code patterns), `files/server/channels/utils/api_test.go`

### TC-009: Decision Querying ("Why was X chosen?")
- **Description**: Test the system's ability to link entities and timelines to explain past decisions.
- **Preconditions**: Thread from TC-004 is indexed.
- **Test Steps**:
    1. Call `POST /api/v1/query` with `{"prompt": "Why was Postgres chosen over MySQL?"}`.
- **Expected Result**: Answer cites the specific messages where the pros/cons were discussed, specifically mentioning the `pgvector` requirement.
- **Actual Files**: `files/server/channels/store/searchtest` (Interface validation).

### TC-010: Performance - Concurrent Query Latency
- **Description**: Ensure query response times remain within thresholds under concurrent load.
- **Preconditions**: 1,000 messages indexed. Use Go benchmark patterns.
- **Test Steps**:
    1. Run 50 concurrent requests to `POST /api/v1/query`.
- **Expected Result**: 95th percentile latency < 3.0 seconds (including LLM synthesis).
- **Actual Files**: `files/server/platform/services/cache/lru_striped_bench_test.go`, `files/server/channels/app/password/hashers/hashers_dev_test.go`

---

## Test Data
- **Sample Messages**: Use `files/e2e-tests/cypress/utils/webhook_utils.js` logic to generate realistic chat threads.
- **Edge Cases**:
    - Messages with only emojis/images (should be ignored or handled via vision LLM).
    - Very long threads (exceeding LLM token limits - must use chunking).
    - Messages in languages other than English (verify embedding support).
- **Error Scenarios**:
    - Expired Mattermost session tokens.
    - Database connection loss (verify retry logic in `files/server/channels/jobs/base_workers_test.go`).

---

## Verification Checklist
- [ ] **Permissions**: Verified that `Context.Session.UserId` is used to filter vector search results at the DB level.
- [ ] **Citations**: Verified that every AI-generated answer includes at least one valid `post_id`.
- [ ] **Hallucination**: Verified that `temperature` is set low (e.g., 0.1) and system prompt enforces "answer only from context."
- [ ] **Incremental**: Verified that the `Event listener` processes messages within 5 seconds of posting.
- [ ] **Accuracy**: Verified that summaries match the core outcome of the source thread.

---

## Sources
- `files/server/channels/api4/apitestlib.go` — Core framework for API integration testing and workspace isolation.
- `files/server/channels/app/helper_test.go` — Test harness for initializing app context and mocking stores.
- `files/server/docker-compose.pgvector.yml` — Infrastructure definition for the vector database.
- `files/server/channels/api4/shared_channel_remotes_test.go` — Reference for complex permission and access control testing.
- `files/server/channels/jobs/base_workers_test.go` — Pattern for testing background workers and panic recovery.
- `files/server/channels/utils/file_test.go` — Logic for testing file I/O limits and attachment handling.
- `files/e2e-tests/cypress/utils/webhook_utils.js` — Utilities for dynamic generation of test payloads and dialogs.
- `files/server/platform/services/cache/lru_striped_bench_test.go` — Benchmarking patterns for concurrent performance.
- `files/api/v4/source/system.yaml` — OpenAPI/Swagger definitions for system-level endpoints.
- `files/server/channels/api4/metrics_test.go` — Patterns for mocking metrics and verifying error status codes.