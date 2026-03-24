This document specifies the User Management requirements for the AI-powered Organizational Memory system, focusing on authentication, authorization, and the user lifecycle. These stories ensure that the AI system inherits and respects the robust security model of the underlying Mattermost architecture.

---

## User Stories

### US-001: Unified Authentication via Mattermost Session
**As a** Mattermost User  
**I want to** access the AI Knowledge Base using my existing Mattermost session  
**So that** I do not have to manage a separate set of credentials for the AI features.

*   **Acceptance Criteria**:
    *   [ ] The AI system must validate the `MMAUTHTOKEN` provided in the request header against the Mattermost server.
    *   [ ] Support for Standard Login, LDAP, and SSO sessions as defined in `files/api/v4/source/users.yaml`.
    *   [ ] If a session is invalid or expired, the AI interface must return a 401 Unauthorized error, triggering a re-authentication flow.
*   **Test Scenarios**:
    *   **Scenario 1**: User logs into Mattermost via SSO and opens the AI interface. *Expected*: AI interface loads successfully without a login prompt.
    *   **Scenario 2**: User provides an expired session token to the AI API. *Expected*: API returns 401 and denies access.
*   **Affected Components**: `files/server/channels/web/context.go`, `files/server/channels/app/authentication.go`, AI API Layer.
*   **Source References**: As documented in **How do users authenticate and manage sessions?** and `files/server/channels/app/authentication.go`.

---

### US-002: Permission-Aware Semantic Search (RAG Filtering)
**As a** Security-Conscious User  
**I want to** ensure that the AI only provides answers based on messages and files I have permission to view  
**So that** sensitive information is not leaked via the "Ask your workspace" interface.

*   **Acceptance Criteria**:
    *   [ ] Every query sent to the vector database (pgvector) must include a filter for `channel_id` or `team_id`.
    *   [ ] The system must use `SessionHasPermissionToChannel` from `files/server/channels/app/authorization.go` to verify access before executing the retrieval step.
    *   [ ] Citations in AI answers must only link to message IDs that the user can currently access.
*   **Test Scenarios**:
    *   **Scenario 1**: User A asks a question about a private channel they are NOT a member of. *Expected*: The AI returns "No relevant information found" or answers only using public data.
    *   **Scenario 2**: User B is removed from a channel and then asks a question. *Expected*: AI results do not include data from the removed channel.
*   **Affected Components**: Retrieval Layer, `files/server/channels/app/authorization.go`, `pgvector` query builder.
*   **Source References**: `files/server/channels/app/authorization.go` and **Research Question: What are the main user roles and permissions?**.

---

### US-003: System Admin AI Feature Governance
**As a** System Admin  
**I want to** enable or disable AI summarization and querying for specific teams or the entire instance  
**So that** I can manage resource costs and compliance requirements.

*   **Acceptance Criteria**:
    *   [ ] A new configuration setting `ServiceSettings.EnableAIKnowledgeBase` must be added to the system config.
    *   [ ] The system must check the `system_admin` role before allowing changes to AI settings, following logic in `files/server/channels/utils/policies-roles-mapping.json`.
    *   [ ] When disabled, the background processing workers must stop ingesting new messages into the vector database.
*   **Test Scenarios**:
    *   **Scenario 1**: System Admin toggles AI off. *Expected*: The "Ask your workspace" UI component disappears for all users.
    *   **Scenario 2**: A Team Admin tries to enable AI for the whole server. *Expected*: Action is denied with a "Permission Denied" error.
*   **Affected Components**: `files/server/channels/utils/policies-roles-mapping.json`, System Console UI, AI Processing Pipeline.
*   **Source References**: **Research Question: What are the main user roles and permissions?** and `files/server/channels/utils/policies-roles-mapping.json`.

---

### US-004: Automated User Lifecycle Sync (Deactivation)
**As a** Security Officer  
**I want to** ensure that deactivated users lose all access to the AI Knowledge Base immediately  
**So that** former employees cannot query organizational memory.

*   **Acceptance Criteria**:
    *   [ ] The AI system must listen for user deactivation events via the WebSocket hub (`files/server/channels/app/web_hub.go`).
    *   [ ] Upon user deactivation, all active AI sessions for that `user_id` must be purged from Redis/Session store.
    *   [ ] Any long-running AI queries initiated by the user must be terminated.
*   **Test Scenarios**:
    *   **Scenario 1**: Admin deactivates User X. *Expected*: User X's active AI query session is immediately terminated and they are logged out.
*   **Affected Components**: `files/server/channels/app/users/users.go`, `files/server/channels/app/web_hub.go`, AI Session Manager.
*   **Source References**: `files/server/channels/app/users/users.go` and **Research Question: How do users authenticate and manage sessions?**.

---

### US-005: Audit Logging for AI Queries
**As a** Compliance Auditor  
**I want to** see a log of which users asked which questions to the AI  
**So that** we can investigate potential misuse of the system.

*   **Acceptance Criteria**:
    *   [ ] Every AI query must be logged with `timestamp`, `user_id`, `query_text`, and `retrieved_channel_ids`.
    *   [ ] Logs must be accessible via the standard Mattermost audit log path managed in `files/server/channels/web/context.go`.
    *   [ ] Logs must NOT store the actual LLM-generated response if it contains sensitive data, only the metadata of the transaction.
*   **Test Scenarios**:
    *   **Scenario 1**: User asks "What is the project budget?". *Expected*: Audit log shows User ID and the query string, but not the specific budget numbers returned by the LLM.
*   **Affected Components**: `files/server/channels/web/context.go`, Audit Logging Service.
*   **Source References**: `files/server/channels/web/context.go` and **Research Question: What validation rules exist for user inputs?**.

---

## Story Estimation & Dependencies

| Story ID | Complexity | Dependencies | Priority |
| :--- | :--- | :--- | :--- |
| **US-001** | Low | Mattermost API4 Connectivity | P0 (Blocker) |
| **US-002** | High | pgvector Schema Design, Authorization Service | P0 (Blocker) |
| **US-003** | Medium | Config Service, Admin UI | P1 |
| **US-004** | Medium | US-001, WebSocket Hub Integration | P1 |
| **US-005** | Low | Audit Log Service | P2 |

---

## Verification Steps
1.  **Auth Bypass Test**: Attempt to query the AI API directly using a forged token. Verify the system rejects it using `authentication.go` logic.
2.  **Permission Leak Test**: Create a private channel with sensitive data. Ensure a user not in that channel receives no results when querying that specific topic.
3.  **Performance Check**: Measure the latency added by the `SessionHasPermissionToChannel` check during the RAG retrieval process. It should be < 50ms.

---

## ## Sources
*   `files/server/channels/app/authorization.go` — Centralized logic for checking user permissions and session validity.
*   `files/server/channels/app/authentication.go` — Core business logic for validating passwords, MFA, and LDAP/SSO authentication.
*   `files/server/channels/utils/policies-roles-mapping.json` — Defines the hierarchy of roles (System Admin, Team Admin, etc.) and their associated permission restrictions.
*   `files/api/v4/source/users.yaml` — API definitions for user login, logout, and session management.
*   `files/server/channels/web/context.go` — Manages request-scoped data and enforces security policies for web-based interactions.
*   `files/server/channels/app/web_hub.go` — Manages real-time WebSocket connections and event broadcasting for user status changes.
*   `files/server/channels/app/users/users.go` — Manages the user lifecycle, including creation, deactivation, and email verification.