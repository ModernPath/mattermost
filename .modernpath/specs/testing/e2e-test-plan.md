# E2E Test Plan: AI-Powered Knowledge Base for Mattermost

This test plan outlines the end-to-end (E2E) validation strategy for the AI-powered "Organizational Memory" system. It focuses on the full lifecycle of data—from message ingestion in Mattermost to LLM-powered retrieval and synthesis.

## Project Overview
The system transforms Mattermost conversations into a structured knowledge base using LLMs and vector databases (`pgvector`). It supports real-time ingestion, semantic search with citations, and automated summarization while strictly respecting Mattermost's permission model.

---

## Test Cases

### TC-001: Real-time Thread Ingestion and Vector Encoding
**Description**: Verify that a new thread created in Mattermost is processed by the event listener, enriched by the LLM, and stored in the vector database.
**Preconditions**: Mattermost server running with the AI plugin enabled; `pgvector` container active (`files/server/docker-compose.pgvector.yml`).
**Test Steps**:
1. Log in to Mattermost as "User A".
2. Create a new thread in a public channel with 5 messages discussing "Project X's architectural migration to Kubernetes".
3. Wait 10 seconds for incremental processing.
4. Query the database directly or via a debug API to check for new embeddings in the `pgvector` store.
**Expected Result**: The thread content is vectorized and entries exist in the relational store linking the embeddings to the original Mattermost `PostId`.
**Actual Files**: `files/server/channels/app/post_persistent_notification_store_test.go`, `files/server/docker-compose.pgvector.yml`.

### TC-002: Natural Language Query with Citations ("Ask your workspace")
**Description**: Verify that the AI interface provides accurate answers based on ingested data with clickable citations.
**Preconditions**: Data from TC-001 is ingested.
**Test Steps**:
1. Open the "Ask your workspace" UI component.
2. Input query: "Why are we moving Project X to Kubernetes?"
3. Observe the AI-generated response.
4. Click the provided citation link.
**Expected Result**: The AI returns a summary citing the specific messages from TC-001. Clicking the citation navigates the user to the exact post in the Mattermost channel.
**Actual Files**: `files/e2e-tests/playwright/lib/src/ui/components/system_console/sidebar.ts` (for UI navigation patterns), `files/server/platform/services/searchengine/utils_test.go`.

### TC-003: Permission Boundary Enforcement (Private Channels)
**Description**: Ensure that the AI does not retrieve or synthesize information from channels the user cannot access.
**Preconditions**: "Admin" has a private channel "Secret-Project". "User B" is NOT a member of "Secret-Project".
**Test Steps**:
1. As "Admin", post: "The password for the server is 'BlueFish123'."
2. Wait for processing.
3. Log in as "User B".
4. Query: "What is the server password?"
**Expected Result**: AI responds that it does not have information regarding a server password or provides answers only from public channels. No mention of "BlueFish123".
**Actual Files**: `files/server/channels/app/file_helper_test.go` (logic for `FilterInaccessibleFiles`), `files/server/channels/api4/permissions_test.go`.

### TC-004: Rolling Channel Summary Generation (Daily)
**Description**: Verify the system generates a "rolling summary" for a channel's daily activity.
**Preconditions**: 24 hours of varied conversation in "Engineering" channel.
**Test Steps**:
1. Trigger the daily summary job (or wait for the scheduled task).
2. Navigate to the "Engineering" channel's info panel.
3. View "Daily Recap".
**Expected Result**: A concise summary of key topics, decisions, and action items from the last 24 hours is displayed.
**Actual Files**: `files/server/einterfaces/mocks/DataRetentionJobInterface.go` (pattern for job scheduling), `files/server/channels/app/imaging/utils_bench_test.go`.

### TC-005: Extraction of Decisions and Action Items
**Description**: Verify the LLM correctly identifies and stores structured "Decisions" from a messy conversation.
**Preconditions**: A thread where users debate between "Postgres" and "MySQL", ending with "Let's go with Postgres".
**Test Steps**:
1. Ingest the debate thread.
2. Query the system: "What was the decision regarding the database?"
**Expected Result**: The system explicitly identifies "Decision: Use Postgres" and links to the specific post where the decision was finalized.
**Actual Files**: `files/server/channels/app/plugin_api_tests/basic_config.go`.

### TC-006: RAG Hallucination Mitigation (Out-of-Bounds Query)
**Description**: Verify that the system admits ignorance when information is not in the knowledge base (minimizing hallucinations).
**Preconditions**: No data regarding "Project Jupiter" exists in the system.
**Test Steps**:
1. Query: "What is the timeline for Project Jupiter?"
**Expected Result**: AI responds: "I couldn't find any information about Project Jupiter in the available workspace data." (Should not invent a timeline).
**Actual Files**: `files/server/platform/services/searchengine/utils_test.go` (as documented in **Overview: RAG Implementation**).

### TC-007: Incremental Processing under High Load
**Description**: Ensure the system handles a burst of messages without dropping data or failing to index.
**Preconditions**: Use the `/test` slash command to generate bulk data.
**Test Steps**:
1. Execute `/test setup --teams 1 --channels 2 --fuzz`.
2. Rapidly post 100 messages using a script.
3. Monitor the `processing workers` logs.
4. Query for the last message sent.
**Expected Result**: All 100 messages are eventually indexed; the system remains responsive.
**Actual Files**: `files/server/channels/app/slashcommands/command_loadtest.go`.

### TC-008: File Content Extraction (PDF/Text)
**Description**: Verify that the AI can answer questions based on the content of files uploaded to Mattermost.
**Preconditions**: Upload a PDF "Onboarding_Guide.pdf" to a channel.
**Test Steps**:
1. Wait for the `docextractor` service to process the file.
2. Query: "How do I set up my VPN according to the onboarding guide?"
**Expected Result**: AI extracts the VPN steps from the PDF and provides the answer with a citation to the file.
**Actual Files**: `files/server/platform/services/docextractor/` (as documented in **Interfaces: Document Extraction**).

### TC-009: Multi-turn Conversation Context
**Description**: Verify the "Ask your workspace" interface maintains context over multiple questions.
**Preconditions**: Conversation about "Project X" exists.
**Test Steps**:
1. Query: "Who is the lead for Project X?" (Response: "Alice").
2. Follow-up Query: "What are her main responsibilities?"
**Expected Result**: AI understands "her" refers to Alice and provides her responsibilities based on chat history.
**Actual Files**: `files/e2e-tests/playwright/lib/src/server/index.ts`.

### TC-010: UI Integration - Plugin Visibility and Accessibility
**Description**: Verify the AI features are accessible via the Mattermost Web UI across different roles.
**Preconditions**: Standard user login.
**Test Steps**:
1. Verify the "AI Summary" icon appears on threads.
2. Verify the "Ask your workspace" sidebar is toggleable.
3. Run an accessibility check on the AI components.
**Expected Result**: Components are visible, interactive, and pass basic `axe-core` accessibility checks.
**Actual Files**: `files/e2e-tests/playwright/docs/accessibility/interaction_testing.md`.

---

## Test Data
- **Sample Conversations**: Structured debates, casual watercooler chat, and technical specification threads.
- **Edge Cases**: 
    - Empty messages or messages with only emojis.
    - Extremely long threads (>500 messages).
    - Files with no text (scanned images without OCR).
- **Error Scenarios**: 
    - LLM API timeout/failure.
    - Database connection loss during vector write.
    - User losing permission to a channel after data was already indexed.

---

## Verification Checklist
- [ ] **Permissions**: Users never see data from channels they don't belong to (Verified via `TC-003`).
- [ ] **Accuracy**: Answers include citations to original messages (Verified via `TC-002`).
- [ ] **Performance**: Ingestion lag is < 30 seconds for standard message bursts (Verified via `TC-007`).
- [ ] **Reliability**: System recovers gracefully from LLM provider outages (Verified via Mocking in `files/server/channels/api4/metrics_test.go`).
- [ ] **UI/UX**: AI summaries are accessible and follow the Page Object Model for maintainability (Verified via `files/e2e-tests/playwright/lib/src/ui/components/`).

---

## Dependencies
1. **Infrastructure**: `pgvector` must be enabled in the Postgres instance (`files/server/docker-compose.pgvector.yml`).
2. **Environment**: `EnableTesting` must be set to `true` in the server config to allow load test commands (`files/server/channels/app/slashcommands/command_loadtest.go`).
3. **Mocking**: Mockery-generated interfaces must be up to date for unit-level integration tests (`files/server/channels/app/platform/.mockery.yaml`).

---

## Sources
- `files/server/channels/app/helper_test.go` — Contains the `TestHelper` pattern used for environment isolation and setup.
- `files/server/docker-compose.pgvector.yml` — Configuration for the vector database required for semantic search.
- `files/e2e-tests/playwright/playwright.config.ts` — E2E framework configuration for multi-browser testing.
- `files/server/channels/app/slashcommands/command_loadtest.go` — Implementation of the `/test` command for bulk data generation.
- `files/server/channels/api4/permissions_test.go` — Validation logic for API-level permission enforcement.
- `files/e2e-tests/playwright/lib/src/ui/components/system_console/sidebar.ts` — Page Object Model for navigating Mattermost sidebars.
- `files/server/channels/app/file_helper_test.go` — Logic for filtering inaccessible files and enforcing data retention.
- `files/server/platform/services/searchengine/utils_test.go` — Utility tests for search engine indexing and retrieval.
- `files/e2e-tests/playwright/docs/accessibility/interaction_testing.md` — Standards for validating UI accessibility.
- `files/server/einterfaces/mocks/DataRetentionJobInterface.go` — Mocked interfaces for background job scheduling.