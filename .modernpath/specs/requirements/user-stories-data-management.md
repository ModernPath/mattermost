This document outlines the detailed user stories for the **Data Management** layer of the AI-powered Knowledge Base system. These stories focus on the CRUD (Create, Read, Update, Delete) operations for the enriched data entities extracted from Mattermost conversations.

---

## User Stories: Data Management (CRUD Operations)

### US-DM-001: Automated Creation of Enriched Knowledge Entities
**As a** System Processing Worker  
**I want to** create structured records in the relational and vector databases for every processed thread  
**So that** the extracted summaries, decisions, and action items are persistent and searchable.

*   **Acceptance Criteria**:
    *   [ ] Successfully insert a `ThreadSummary` record into PostgreSQL linked to the original `PostId`.
    *   [ ] Generate and store a vector embedding in `pgvector` for each summary and decision.
    *   [ ] Create `ActionItem` records with a status of `pending` and assigned `UserId` (if extracted).
    *   [ ] Ensure all records include a `ChannelId` and `TeamId` for permission scoping.
*   **Test Scenarios**:
    *   *Scenario*: A new thread is finalized in Mattermost.
    *   *Expected Result*: A new row appears in `knowledge_summaries` and a corresponding vector exists in the `embeddings` table with a cosine distance of < 0.1 to the input text's embedding.
*   **Affected Components**: `Processing Workers`, `PostgreSQL`, `pgvector`.
*   **References**: Based on the requirement for `pgvector` storage in `files/server/docker-compose.pgvector.yml` and the event-driven pipeline architecture.

### US-DM-002: Retrieval of Knowledge with Permission Scoping
**As a** Mattermost User  
**I want to** read extracted decisions and summaries only from channels I have access to  
**So that** sensitive organizational information is not leaked via the AI interface.

*   **Acceptance Criteria**:
    *   [ ] Retrieval queries must join the `knowledge` tables with Mattermost `ChannelMembers` or `TeamMembers`.
    *   [ ] Use the existing `SessionHasPermissionToChannel` logic from `files/server/channels/app/authorization.go`.
    *   [ ] The system must return a "403 Forbidden" or empty result if a user attempts to read a summary from a private channel they are not in.
*   **Test Scenarios**:
    *   *Scenario*: User A (not in Private Channel X) queries for decisions made in Channel X.
    *   *Expected Result*: Zero results returned, even if the data exists in the vector database.
*   **Affected Components**: `Retrieval Layer`, `Authorization Module`.
*   **References**: `files/server/channels/app/authorization.go` (Session permission checks) and `files/api/v4/source/users.yaml`.

### US-DM-003: Manual Update of AI-Extracted Decisions
**As a** Channel Admin  
**I want to** edit an AI-generated decision record  
**So that** I can correct hallucinations or add missing context that the LLM missed.

*   **Acceptance Criteria**:
    *   [ ] Provide a `PUT /api/v4/knowledge/decisions/{id}` endpoint.
    *   [ ] Updates to the text must trigger a background job to re-generate the vector embedding in `pgvector`.
    *   [ ] Maintain an `is_edited` flag and store the `editor_user_id`.
*   **Test Scenarios**:
    *   *Scenario*: Admin changes "Project Alpha is cancelled" to "Project Alpha is postponed to Q4."
    *   *Expected Result*: The relational record updates immediately; the vector search for "postponed" now returns this record.
*   **Affected Components**: `Web/API Interface`, `Embedding Worker`, `PostgreSQL`.
*   **References**: Logic mirrors `UpdatePost` in `files/server/channels/api4/post.go` and property management in `files/server/channels/app/properties/property_value.go`.

### US-DM-004: Synchronized Deletion for Data Compliance
**As a** System Administrator  
**I want to** automatically delete knowledge base entries when the source Mattermost messages are deleted  
**So that** the system complies with data retention policies and "Right to be Forgotten" requests.

*   **Acceptance Criteria**:
    *   [ ] Listen for `POST_DELETED` events from the Mattermost event bus.
    *   [ ] Cascade deletion from the source `PostId` to all associated `ThreadSummary`, `Decision`, and `Embedding` records.
    *   [ ] Verification: No orphaned embeddings should exist in `pgvector` without a valid source reference.
*   **Test Scenarios**:
    *   *Scenario*: A user deletes a thread containing a recorded decision.
    *   *Expected Result*: A query to the AI for that decision returns "Information no longer available."
*   **Affected Components**: `Event Listener`, `Data Retention Job`.
*   **References**: `files/server/channels/app/post.go` (DeletePost logic) and `Data Retention Filtering` as documented in **Search and Filtering Capabilities**.

### US-DM-005: CRUD Operations for Entity Linking (Graph Structure)
**As a** Developer  
**I want to** create and read links between extracted entities (e.g., Project X) and multiple message threads  
**So that** I can build a timeline of how a project evolved across different channels.

*   **Acceptance Criteria**:
    *   [ ] Create a join table `entity_mentions` linking `EntityId` to `PostId`.
    *   [ ] Support `GET /api/v4/knowledge/entities/{id}/timeline` to retrieve all linked posts in chronological order.
    *   [ ] Validate that entity names are normalized (e.g., "Project-Alpha" and "Project Alpha" map to the same ID).
*   **Test Scenarios**:
    *   *Scenario*: Query the timeline for "Migration Project."
    *   *Expected Result*: A list of citations from 3 different channels where the project was discussed.
*   **Affected Components**: `Relational Store`, `Extraction Worker`.
*   **References**: `files/server/channels/app/import_functions.go` (Entity management logic) and the project requirement for a `relational/graph structure`.

---

## Story Estimation & Dependencies

| Story ID | Complexity | Dependencies | Priority |
| :--- | :--- | :--- | :--- |
| **US-DM-001** | High | Event Listener, LLM Pipeline | P0 (Blocker) |
| **US-DM-002** | Medium | US-DM-001, Auth System | P0 |
| **US-DM-003** | Low | US-DM-001, API Framework | P1 |
| **US-DM-004** | Medium | US-DM-001, Retention Policies | P1 |
| **US-DM-005** | High | US-DM-001, Entity Extraction | P2 |

---

## Verification Steps
1.  **Database Integrity**: Run `SELECT count(*) FROM knowledge_summaries WHERE embedding IS NULL;` — should always be 0.
2.  **Permission Check**: Use a test runner to simulate a user session via `files/server/channels/app/authorization.go` and attempt to access a summary from an unauthorized `ChannelId`.
3.  **Vector Accuracy**: Perform a similarity search in `pgvector` using a known phrase from a summary to ensure the `Read` operation returns the correct `PostId` citation.
4.  **Event Latency**: Measure the time from `Post` creation in Mattermost to `Summary` availability in the knowledge base (Target: < 30 seconds).

---

## Sources
- `files/server/docker-compose.pgvector.yml` — Defines the vector database integration required for semantic search storage.
- `files/server/channels/app/authorization.go` — Contains core logic for session-based permission checks (essential for US-DM-002).
- `files/server/channels/app/post.go` — Reference for how Mattermost handles post lifecycle, used to model knowledge record deletion (US-DM-004).
- `files/server/channels/app/properties/property_value.go` — Reference for batch CRUD operations and property management (US-DM-003).
- `files/api/v4/source/posts.yaml` — API contract for post-related data, used to ensure knowledge citations link back correctly.
- **Search and Filtering Capabilities** (Analysis Document) — Confirms the architecture for "Application-Level Access Control Filtering" and "Data Retention Filtering."
- **Core Domain Entities** (Analysis Document) — Identifies Teams, Channels, and Users as the primary actors for data scoping.