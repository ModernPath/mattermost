## User Stories - Integration Features

This document outlines the user stories for the integration layer of the AI-powered organizational memory system for Mattermost. These stories focus on how the system interacts with Mattermost APIs, respects security protocols, and integrates with external LLM providers.

---

### US-001: Real-time Message Ingestion via WebSocket Listener
**Story ID**: US-001  
**As a** System Processing Worker  
**I want to** listen to the Mattermost WebSocket stream for new posts and thread updates  
**So that** I can incrementally ingest data into the AI processing pipeline without manual triggers.

**Acceptance Criteria**:
- [ ] Establish a persistent WebSocket connection using the Mattermost `WebHub` infrastructure (`files/server/channels/app/web_hub.go`).
- [ ] Filter incoming events to only process `websocket.EVENT_POSTED` and `websocket.EVENT_POST_EDITED`.
- [ ] Extract the `Post` object, including `ChannelId`, `RootId` (for threading), and `Message` content as defined in `files/server/channels/api4/post.go`.
- [ ] Successfully push the raw message data into the asynchronous background processing queue.

**Test Scenarios**:
1. **Scenario**: A user sends a message in a public channel.  
   **Expected Result**: The listener captures the event and logs a successful hand-off to the processing worker.
2. **Scenario**: A user edits an existing message to add a decision.  
   **Expected Result**: The listener captures the `post_edited` event, triggering a re-processing of that specific thread summary.

**Affected Components**:
- `files/server/channels/app/platform/websocket_router.go` (Event routing)
- `files/server/channels/app/web_hub.go` (Connection management)
- New Module: `ingestion-service`

**Story Estimation**:
- **Complexity**: Medium
- **Dependencies**: Mattermost API v4 connectivity must be active.

---

### US-002: Permission-Aware Semantic Search Retrieval
**Story ID**: US-002  
**As a** Mattermost User  
**I want to** receive AI-generated answers that only include information from channels I have permission to view  
**So that** organizational secrets and private conversations remain secure.

**Acceptance Criteria**:
- [ ] The retrieval layer must intercept the user's `Session` token via `files/server/channels/web/context.go`.
- [ ] Before querying the vector database (pgvector), the system must fetch the list of `ChannelIds` the user is authorized to access using `SessionHasPermissionToChannel` from `files/server/channels/app/authorization.go`.
- [ ] The vector database query must include a metadata filter: `WHERE channel_id IN ([Authorized_List])`.
- [ ] If a user lacks permission to the source message of a citation, that citation must be redacted from the final AI response.

**Test Scenarios**:
1. **Scenario**: User A (not in Private Channel X) asks a question related to a project discussed in Channel X.  
   **Expected Result**: The AI response does not include any data or citations from Channel X.
2. **Scenario**: User B (System Admin) asks the same question.  
   **Expected Result**: The AI response includes data from Channel X as documented in **Main User Roles: System Admin**.

**Affected Components**:
- `files/server/channels/app/authorization.go` (Permission checks)
- `files/server/channels/utils/policies-roles-mapping.json` (Role definitions)
- New Module: `retrieval-api`

**Story Estimation**:
- **Complexity**: High
- **Dependencies**: US-001 (Data must be indexed with `channel_id` metadata).

---

### US-003: LLM Provider API Integration (Extraction Layer)
**Story ID**: US-003  
**As a** Processing Worker  
**I want to** send structured message batches to an external LLM (Anthropic/OpenAI)  
**So that** I can extract summaries, decisions, and action items.

**Acceptance Criteria**:
- [ ] Implement a secure API client supporting the providers listed in the **Technology Stack** (Anthropic, OpenAI).
- [ ] Format Mattermost threads into a structured prompt that includes message timestamps and author roles (e.g., "Team Admin").
- [ ] Enforce a schema-based response (JSON) to ensure "decisions" and "action items" are returned in a format compatible with the relational database.
- [ ] Implement retry logic for transient failures (HTTP 429, 502) similar to the Elasticsearch client logic in `files/server/enterprise/elasticsearch/elasticsearch/elasticsearch.go`.

**Test Scenarios**:
1. **Scenario**: A complex 20-message thread is processed.  
   **Expected Result**: The system returns a JSON object containing a 3-sentence summary and a list of identified action items.
2. **Scenario**: The LLM provider returns a 429 Rate Limit error.  
   **Expected Result**: The worker implements exponential backoff and retries the request.

**Affected Components**:
- New Module: `llm-orchestrator`
- `files/server/platform/services/searchengine` (Pattern for retry logic)

**Story Estimation**:
- **Complexity**: Medium
- **Dependencies**: API keys configured in system settings.

---

### US-004: Citation Deep-Linking API
**Story ID**: US-004  
**As a** Mattermost User  
**I want to** click on a citation in an AI answer  
**So that** I am taken directly to the original message in the Mattermost interface.

**Acceptance Criteria**:
- [ ] The AI response must return a unique `PostId` for every fact cited.
- [ ] The system must generate a Mattermost permalink following the format: `/[team-name]/pl/[post-id]`.
- [ ] Use `getPostInfo` from `files/server/channels/api4/post.go` to verify the post still exists before generating the link.
- [ ] Citations must be rendered in the UI as clickable footnotes or inline links.

**Test Scenarios**:
1. **Scenario**: User clicks a citation link `[1]` in the chat interface.  
   **Expected Result**: The Mattermost web/mobile client jumps to the specific message in the channel history.
2. **Scenario**: A cited message was deleted after indexing.  
   **Expected Result**: The system detects the missing post via `GetPost` and provides a "Message no longer available" tooltip.

**Affected Components**:
- `files/server/channels/api4/post.go` (Post retrieval)
- `files/server/channels/web/web.go` (URL routing)

**Story Estimation**:
- **Complexity**: Low
- **Dependencies**: US-001 (Post IDs must be stored in the knowledge base).

---

### US-005: Outbound Integration for Extracted Action Items
**Story ID**: US-005  
**As a** Project Manager  
**I want to** automatically push extracted "Action Items" to external webhooks  
**So that** they can be converted into Jira tickets or GitHub issues.

**Acceptance Criteria**:
- [ ] Utilize the existing webhook utility logic in `files/e2e-tests/cypress/utils/webhook_utils.js` to construct outbound payloads.
- [ ] Allow administrators to configure "Destination Webhooks" per channel.
- [ ] When an "Action Item" is extracted with a high confidence score, trigger an HTTP POST to the configured external endpoint.
- [ ] Include the original Mattermost message link and the identified "Assignee" in the payload.

**Test Scenarios**:
1. **Scenario**: A thread ends with "John, please update the docs."  
   **Expected Result**: The system extracts an action item and sends a JSON payload to the configured Jira webhook.
2. **Scenario**: No webhook is configured for a channel.  
   **Expected Result**: Action items are stored internally but no outbound request is attempted.

**Affected Components**:
- `files/e2e-tests/cypress/webhook_serve.js` (Reference for webhook handling)
- `files/server/channels/app/platform/service.go` (Integration service)

**Story Estimation**:
- **Complexity**: Medium
- **Dependencies**: US-003 (Action item extraction).

---

## Story Estimation Summary

| Story ID | Complexity | Primary Dependencies |
| :--- | :--- | :--- |
| US-001 | Medium | Mattermost API v4 |
| US-002 | High | US-001, Auth Logic |
| US-003 | Medium | External LLM API |
| US-004 | Low | US-001 |
| US-005 | Medium | US-003 |

---

## Verification Steps
1. **Permissions Test**: Create a test user with "Channel User" permissions. Ensure they cannot query data from a "Private Channel" they are not part of. Reference `files/server/channels/app/authorization.go`.
2. **Ingestion Latency**: Measure the time from a message being posted in Mattermost to it appearing in the vector database. Target: < 5 seconds.
3. **Citation Accuracy**: Verify that the `post_id` returned in the AI response matches the `id` field of the source message in the `Posts` table.
4. **LLM Resilience**: Simulate a 503 error from the LLM provider and verify the system retries 3 times before logging a failure.

---

## Sources
- `files/server/channels/api4/post.go` — Defines CRUD operations and data structures for Mattermost messages.
- `files/server/channels/app/authorization.go` — Contains core logic for session-based permission checks.
- `files/server/channels/app/web_hub.go` — Manages real-time WebSocket connections and message broadcasting.
- `files/server/channels/utils/policies-roles-mapping.json` — Maps system policies to specific user roles (Admin, User, etc.).
- `files/server/channels/app/platform/websocket_router.go` — Routes incoming WebSocket events to backend handlers.
- `files/e2e-tests/cypress/utils/webhook_utils.js` — Utility for generating and testing interactive webhook payloads.
- `files/server/enterprise/elasticsearch/elasticsearch/elasticsearch.go` — Reference for implementing resilient API clients with retry logic.
- `files/server/channels/web/context.go` — Manages the request context and security policy enforcement.