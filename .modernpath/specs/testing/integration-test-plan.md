# Integration Test Plan: AI-Powered Knowledge Base for Mattermost

This test plan defines the integration testing strategy for the AI-powered "Organizational Memory" system. It focuses on the interaction between the Mattermost event stream, LLM extraction workers, and the hybrid storage layer (Postgres + pgvector).

## 1. Integration Testing Strategy
The strategy leverages the existing **Mattermost TestHelper Pattern** (as documented in **Codebase Research: Custom Testing Frameworks**) to initialize an isolated application context with a real PostgreSQL database and mocked LLM providers.

### Key Components Under Test
1.  **Event Listener → Worker Queue**: Ensuring real-time message capture.
2.  **Worker → LLM Provider**: Validating extraction of decisions and summaries.
3.  **Extraction → Storage (pgvector)**: Verifying embedding generation and storage.
4.  **Retrieval Layer → Permissions**: Ensuring RAG only pulls data the user is authorized to see.

---

## 2. Test Cases

### TC-001: End-to-End Message Ingestion to Vector Storage
- **Test ID**: TC-001
- **Description**: Verify that a new message posted in a Mattermost channel is correctly ingested, embedded, and stored in the vector database.
- **Preconditions**: Mattermost server running with the AI plugin enabled; `pgvector` extension active in Postgres.
- **Test Steps**:
    1.  Initialize `TestHelper` using `Setup()` from `files/server/channels/app/helper_test.go`.
    2.  Create a test user and a public channel.
    3.  Post a message: "We decided to use Kubernetes for the new deployment."
    4.  Wait for the event-driven worker to process the post.
    5.  Query the `KnowledgeBase` table for the post ID.
- **Expected Result**: A record exists in the database with a non-null embedding vector and the original `PostId`.
- **Actual Files**: `files/server/channels/app/post_test.go`, `files/server/docker-compose.pgvector.yml`

### TC-002: LLM Decision Extraction Interaction
- **Test ID**: TC-002
- **Description**: Verify the interaction between the processing worker and the LLM extraction logic to identify "Decisions".
- **Preconditions**: Mock LLM provider configured to return a structured JSON decision.
- **Test Steps**:
    1.  Post a thread containing 5 messages discussing architectural choices.
    2.  Trigger the extraction worker manually or via WebSocket event.
    3.  Verify the worker calls the LLM service with the full thread context.
    4.  Check the `Decisions` relational table.
- **Expected Result**: A new entry in the `Decisions` table linked to the thread root ID with the summary "Kubernetes chosen for deployment."
- **Actual Files**: `files/server/einterfaces/mocks/CloudJobInterface.go` (for worker mocking), `files/server/channels/app/helper_test.go`

### TC-003: Permission-Aware Semantic Search (RAG)
- **Test ID**: TC-003
- **Description**: Ensure the retrieval layer respects Mattermost channel permissions during a semantic query.
- **Preconditions**: User A is in Channel 1; User B is in Channel 2 (Private). Both channels have ingested data.
- **Test Steps**:
    1.  As User A, call the "Ask your workspace" API with a query relevant to Channel 2's content.
    2.  Execute the search using the `apitestlib.go` framework.
- **Expected Result**: The system returns "No information found" or results only from Channel 1. It must NOT retrieve data from Channel 2.
- **Actual Files**: `files/server/channels/api4/apitestlib.go`, `files/server/channels/app/file_helper_test.go` (for permission logic reference).

### TC-004: Citation Linking Accuracy
- **Test ID**: TC-004
- **Description**: Verify that generated answers include valid, clickable citations to the original Mattermost messages.
- **Preconditions**: Messages ingested into the vector store with metadata.
- **Test Steps**:
    1.  Perform a query: "What was the decision on the database?"
    2.  Inspect the JSON response for the `citations` array.
    3.  Verify the `PostId` in the citation matches the source message in the `Posts` table.
- **Expected Result**: Answer contains a citation object with a valid `PostId` and deep-link URL.
- **Actual Files**: `files/server/channels/api4/apitestlib.go`, `files/api/v4/source/system.yaml`

### TC-005: Incremental Processing on Thread Updates
- **Test ID**: TC-005
- **Description**: Ensure that adding a message to an existing thread triggers a re-summary without duplicating the entire thread in the vector store.
- **Preconditions**: A thread already exists and is summarized.
- **Test Steps**:
    1.  Post a new reply to an existing summarized thread.
    2.  Monitor the processing worker.
    3.  Check if the `KnowledgeBase` entry for the thread is updated (upsert) rather than duplicated.
- **Expected Result**: One record exists for the thread summary; the `UpdatedAt` timestamp is refreshed.
- **Actual Files**: `files/server/channels/store/sqlstore/post_persistent_notification_store_test.go`

### TC-006: LLM Provider Failover Interaction
- **Test ID**: TC-006
- **Description**: Verify the system switches to a secondary LLM provider (e.g., Anthropic) if the primary (OpenAI) returns a 5xx error.
- **Preconditions**: Primary LLM mock set to return `InternalServerError`.
- **Test Steps**:
    1.  Submit a message for processing.
    2.  Observe the logs for "Primary provider failed, retrying with secondary."
    3.  Verify the extraction completes successfully.
- **Expected Result**: Extraction is successful despite the primary provider failure.
- **Actual Files**: `files/server/platform/services/cache/mocks/Provider.go` (as a pattern for provider mocking).

### TC-007: Channel-Level Rolling Summary Generation
- **Test ID**: TC-007
- **Description**: Verify the background job scheduler correctly triggers and stores daily channel summaries.
- **Preconditions**: Job scheduler active; `SetupEnterprise` license used (as per `helper_test.go`).
- **Test Steps**:
    1.  Inject 50 messages into a channel for "Today".
    2.  Manually trigger the `RollingSummaryJob`.
    3.  Query the `ChannelSummaries` table.
- **Expected Result**: A summary exists for the channel covering the correct time range and message count.
- **Actual Files**: `files/server/einterfaces/mocks/DataRetentionJobInterface.go` (reference for job mocking).

### TC-008: Handling Inaccessible Files in RAG
- **Test ID**: TC-008
- **Description**: Verify that if a file is deleted from Mattermost, it is removed from the AI Knowledge Base.
- **Preconditions**: A PDF file is ingested and searchable.
- **Test Steps**:
    1.  Delete the file via Mattermost API.
    2.  Wait for the cleanup worker.
    3.  Perform a semantic search that previously matched the file content.
- **Expected Result**: The file content is no longer returned in the search results.
- **Actual Files**: `files/server/channels/app/file_helper_test.go` (specifically `TestFilterInaccessibleFiles`).

### TC-009: Large Context Thread Summarization
- **Test ID**: TC-009
- **Description**: Verify the system handles threads exceeding the LLM token limit by using a map-reduce or sliding window approach.
- **Preconditions**: A thread with 200+ long messages.
- **Test Steps**:
    1.  Post the large thread.
    2.  Trigger summarization.
    3.  Verify the worker splits the request into chunks.
- **Expected Result**: A coherent summary is produced without "Token limit exceeded" errors.
- **Actual Files**: `files/server/channels/utils/file_test.go` (reference for `LimitedReaderWithError` patterns).

### TC-010: Concurrent Query Performance under Load
- **Test ID**: TC-010
- **Description**: Verify system stability when multiple users query the Knowledge Base simultaneously.
- **Preconditions**: Use the `/test loadtest` command (from `command_loadtest.go`).
- **Test Steps**:
    1.  Run `/test loadtest setup --users 10 --teams 1`.
    2.  Simulate 10 concurrent API calls to the "Ask" endpoint.
    3.  Monitor Postgres connection pool and LLM rate limits.
- **Expected Result**: All queries return within defined thresholds (e.g., < 5s) without 500 errors.
- **Actual Files**: `files/server/channels/app/slashcommands/command_loadtest.go`, `files/server/platform/services/cache/lru_striped_bench_test.go`.

---

## 3. Test Data
- **Sample Messages**: Technical discussions, HR policy snippets, meeting transcripts.
- **Edge Cases**:
    - Messages with only emojis (should be ignored by LLM).
    - Messages in languages other than English (verify embedding support).
    - Threads with 1000+ replies.
- **Error Scenarios**:
    - Vector database connection timeout.
    - LLM returning malformed JSON.
    - User with no channel memberships querying the system.

---

## 4. Verification Checklist
- [ ] **Data Integrity**: Vector embeddings match the source text content (semantic similarity check).
- [ ] **Security**: No data leakage between private channels in search results.
- [ ] **Traceability**: Every AI-generated answer has a `PostId` link to the source.
- [ ] **Performance**: Semantic search response time < 2 seconds (excluding LLM generation).
- [ ] **Resilience**: System recovers from LLM API timeouts via retries.

---

## 5. Sources
- `files/server/channels/app/helper_test.go` — Provides the `TestHelper` pattern for initializing the Mattermost app context.
- `files/server/channels/api4/apitestlib.go` — Infrastructure for API integration tests and temporary workspace management.
- `files/server/docker-compose.pgvector.yml` — Configuration for the vector-enabled PostgreSQL environment.
- `files/server/channels/app/slashcommands/command_loadtest.go` — Implementation of the `/test` command for bulk data generation.
- `files/server/channels/app/file_helper_test.go` — Logic for testing file accessibility and retention policies.
- `files/server/einterfaces/mocks/CloudJobInterface.go` — Mocking patterns for background workers and schedulers.
- `files/server/platform/services/cache/lru_striped_bench_test.go` — Benchmarking patterns for concurrent access and load testing.
- `files/server/channels/utils/api_test.go` — Patterns for testing error rendering and security boundaries.