# User Stories: AI-Powered Organizational Memory for Mattermost

This document outlines the core user stories for transforming Mattermost conversations into a structured, queryable knowledge base. These stories leverage the existing Mattermost architecture, specifically its permission models, event-driven messaging, and support for `pgvector`.

---

## User Stories

### US-001: Real-time Ingestion of Workspace Conversations
**As a** System Administrator  
**I want** the system to automatically ingest every new message, thread, and file upload in real-time  
**So that** the organizational memory is always up-to-date without manual intervention.

*   **Acceptance Criteria**:
    *   [ ] System must listen to WebSocket events for `POSTED` and `POST_EDITED` actions via the `websocket_router.go` logic.
    *   [ ] Ingestion must include the message text, sender ID, channel ID, and parent thread ID.
    *   [ ] Files must be processed using the `docextractor` service to pull text from PDFs/Docs.
    *   [ ] Data must be queued for asynchronous processing to prevent blocking real-time chat performance.
*   **Test Scenarios**:
    *   **Scenario**: Post a new message in a public channel. **Expected**: The ingestion worker logs a successful receipt and queues the post ID for embedding.
    *   **Scenario**: Edit an existing post. **Expected**: The system updates the existing record in the knowledge base to reflect the new content.
*   **Affected Components**: `files/server/channels/app/platform/websocket_router.go`, `files/server/platform/services/docextractor`, `files/server/channels/app/post_helpers.go`.
*   **Estimation**:
    *   Complexity: Medium
    *   Dependencies: WebSocket Hub connectivity (`files/server/channels/app/web_hub.go`).

---

### US-002: AI-Powered Extraction of Decisions and Action Items
**As a** Project Manager  
**I want** the system to automatically identify and tag decisions and action items within a thread  
**So that** I can track project progress without reading through hundreds of messages.

*   **Acceptance Criteria**:
    *   [ ] Use an LLM (e.g., Anthropic/OpenAI) to analyze completed threads.
    *   [ ] Extracted "Decisions" must be stored in the relational database linked to the original post IDs.
    *   [ ] Extracted "Action Items" must identify the assignee (if mentioned) and the task description.
    *   [ ] Summaries must be generated at the thread level once a thread is inactive for 30 minutes.
*   **Test Scenarios**:
    *   **Scenario**: A thread concludes with "We decided to use PostgreSQL." **Expected**: A record appears in the `decisions` table linked to that thread.
    *   **Scenario**: A message says "@bob please update the docs." **Expected**: An action item is extracted for user "bob".
*   **Affected Components**: New AI Processing Worker, `files/server/channels/app/post_helpers.go`.
*   **Estimation**:
    *   Complexity: High
    *   Dependencies: US-001 (Ingestion Pipeline).

---

### US-003: Permission-Aware "Ask Your Workspace" Interface
**As an** End User  
**I want** to ask natural language questions about my workspace (e.g., "Why did we choose pgvector?")  
**So that** I can find information quickly without knowing which channel it happened in.

*   **Acceptance Criteria**:
    *   [ ] Queries must use RAG (Retrieval-Augmented Generation) with `pgvector` for semantic search.
    *   [ ] **Security Constraint**: The retrieval layer MUST filter results based on the user's current session permissions using `SessionHasPermissionToChannel`.
    *   [ ] Answers must include citations (links) to the original Mattermost posts.
    *   [ ] Hallucinations must be minimized by instructing the LLM to only answer based on the retrieved context.
*   **Test Scenarios**:
    *   **Scenario**: A user asks a question about a private channel they are NOT in. **Expected**: The system returns "No information found" or answers only using public data.
    *   **Scenario**: A user asks "What is the status of Project X?" **Expected**: System provides a summary and links to the 3 most relevant threads.
*   **Affected Components**: `files/server/channels/app/authorization.go`, `files/server/docker-compose.pgvector.yml`, `files/api/v4/source/posts.yaml`.
*   **Estimation**:
    *   Complexity: High
    *   Dependencies: US-005 (Vector Storage), `SessionHasPermissionTo` logic.

---

### US-004: Rolling Channel Summaries (Daily/Weekly)
**As a** Remote User  
**I want** to receive a daily summary of activity in high-volume channels  
**So that** I can catch up on key topics without reading every message.

*   **Acceptance Criteria**:
    *   [ ] System must generate a "Recap" of channel activity every 24 hours.
    *   [ ] Summaries must be categorized by "Key Topics," "Decisions Made," and "Pending Questions."
    *   [ ] Summaries should be delivered via the System Bot in a Direct Message or a dedicated "Recaps" tab.
*   **Test Scenarios**:
    *   **Scenario**: 100 messages are posted in "Engineering" today. **Expected**: At 8 AM tomorrow, the user receives a 3-paragraph summary of those 100 messages.
*   **Affected Components**: `files/server/channels/app/email/email.go` (for digest logic), `files/server/channels/app/platform/service.go`.
*   **Estimation**:
    *   Complexity: Medium
    *   Dependencies: US-002 (Extraction logic).

---

### US-005: Semantic Search with pgvector Integration
**As a** System Developer  
**I want** to store message embeddings in a vector-optimized database  
**So that** the system can perform fast semantic lookups.

*   **Acceptance Criteria**:
    *   [ ] Configure PostgreSQL with the `pgvector` extension as defined in `docker-compose.pgvector.yml`.
    *   [ ] Create a schema for `post_embeddings` containing `post_id`, `embedding` (vector type), and `channel_id` (for permission filtering).
    *   [ ] Implement a background job using the `Job Scheduler` to re-index old posts.
*   **Test Scenarios**:
    *   **Scenario**: Run a cosine similarity query for "database scaling." **Expected**: Returns post IDs related to "sharding," "replication," and "Postgres" even if the exact word "scaling" isn't present.
*   **Affected Components**: `files/server/docker-compose.pgvector.yml`, `files/server/channels/store/sqlstore`, `files/server/einterfaces/jobs`.
*   **Estimation**:
    *   Complexity: Medium
    *   Dependencies: Infrastructure setup (Postgres + pgvector).

---

## Story Estimation Summary

| Story ID | Title | Complexity | Primary Dependency |
| :--- | :--- | :--- | :--- |
| US-001 | Real-time Ingestion | Medium | WebSocket Hub |
| US-002 | AI Extraction | High | US-001 |
| US-003 | NL Interface (RAG) | High | US-005, US-001 |
| US-004 | Rolling Summaries | Medium | US-002 |
| US-005 | Vector Storage | Medium | Infrastructure |

---

## Verification & Implementation Steps

1.  **Infrastructure**: Enable `pgvector` in the local development environment using `files/server/docker-compose.pgvector.yml`.
2.  **Hooking**: Register a new asynchronous hook in `files/server/channels/app/post_helpers.go` that triggers on `createPost`.
3.  **Security**: Ensure all RAG retrieval queries include a `WHERE channel_id IN (...)` clause, where the list of IDs is fetched from `GetChannelsForUser` in `files/server/channels/app/channel.go`.
4.  **Testing**: Use the existing Cypress suite (`files/e2e-tests/cypress`) to create a test that posts a message and verifies its presence in the vector store after a short delay.

---

## Sources

- `files/server/channels/app/authorization.go` — Core logic for checking if a user session has permissions for specific teams/channels.
- `files/server/channels/app/platform/websocket_router.go` — Routes real-time events; essential for the ingestion listener.
- `files/server/docker-compose.pgvector.yml` — Infrastructure definition for the vector-enabled database.
- `files/server/channels/app/post_helpers.go` — Contains helper functions for post creation and manipulation.
- `files/server/platform/services/docextractor` — Service interface for extracting text from uploaded files.
- `files/server/channels/app/web_hub.go` — Manages active WebSocket connections and event broadcasting.
- `files/api/v4/source/posts.yaml` — API definitions for post retrieval and search, used for citation links.
- `files/server/channels/utils/policies-roles-mapping.json` — Defines the hierarchy of roles (Admin vs User) to be respected by the AI.
- **Subsystem: Channels Core** — Overview of how Teams, Channels, and Users interact.
- **Subsystem: Search Engine Broker** — Documentation on the pluggable search architecture (Elasticsearch vs DB).