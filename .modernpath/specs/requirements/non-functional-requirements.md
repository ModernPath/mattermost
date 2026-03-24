## User Stories: Non-Functional Requirements (NFRs)

This document defines the Non-Functional Requirements for the AI-powered "Organizational Memory" system integrated with Mattermost. These stories focus on ensuring the system is secure, performant, scalable, and operationally robust.

---

## User Stories

### US-001: Permission-Aware Retrieval (Security)
**Story ID**: US-001  
**As a** Security Officer  
**I want to** ensure that the AI only retrieves and synthesizes information from channels and threads the querying user has explicit permission to access  
**So that** sensitive organizational data is not leaked to unauthorized users via the AI interface.

*   **Acceptance Criteria**:
    *   [ ] Every vector search query must include a filter clause containing a list of `channel_ids` the user is permitted to view.
    *   [ ] The system must resolve permissions in real-time by querying the Mattermost authorization layer before executing the RAG pipeline.
    *   [ ] Citations provided in AI answers must link to messages that the user can currently view in the Mattermost UI.
*   **Test Scenarios**:
    *   **Scenario**: User A asks a question about a project discussed in a Private Channel they are NOT a member of. 
    *   **Expected Outcome**: The AI responds that it has no information on that topic or provides an answer based only on Public Channels User A belongs to.
*   **Affected Components**: Retrieval Layer, Retrieval + LLM Synthesis Layer, `files/server/channels/app/authorization.go`.
*   **Complexity**: High
*   **Dependencies**: Mattermost User Session validation, Vector DB metadata indexing of `channel_id`.
*   **Source References**: Based on the role hierarchy and restriction logic documented in **Research Question: What are the main user roles and permissions?** and enforced in `files/server/channels/app/authorization.go`.

---

### US-002: Real-Time Ingestion Latency (Performance)
**Story ID**: US-002  
**As an** End User  
**I want to** be able to query information about a conversation that happened just a few minutes ago  
**So that** the "organizational memory" feels current and relevant.

*   **Acceptance Criteria**:
    *   [ ] The end-to-end latency from a message being posted in Mattermost to it being searchable in the vector database must be $< 10$ seconds for 95% of messages.
    *   [ ] The event listener must handle bursts of up to 500 messages per second without dropping events.
    *   [ ] Processing workers must use a non-blocking, asynchronous queue (Redis) to manage embedding tasks.
*   **Test Scenarios**:
    *   **Scenario**: Post a unique "secret code" in a channel and immediately (after 10s) ask the AI "What is the secret code mentioned in this channel?".
    *   **Expected Outcome**: The AI correctly identifies the code and provides the citation.
*   **Affected Components**: Event listener, processing workers, embedding + extraction pipeline.
*   **Complexity**: Medium
*   **Dependencies**: WebSocket connection stability, LLM API throughput (Anthropic/OpenAI).
*   **Source References**: Uses the real-time messaging infrastructure via WebSockets as described in `files/server/channels/app/platform/websocket_router.go`.

---

### US-003: Scalable Vector Indexing (Scalability)
**Story ID**: US-003  
**As a** System Administrator  
**I want to** ensure the system maintains sub-second query performance even as the message history grows to millions of records  
**So that** the system remains usable for large enterprise deployments.

*   **Acceptance Criteria**:
    *   [ ] The `pgvector` database must utilize HNSW (Hierarchical Navigable Small World) indexing for high-speed approximate nearest neighbor search.
    *   [ ] Query response time for the vector search component must remain $< 500ms$ with a dataset of 10 million vectors.
    *   [ ] The system must support horizontal scaling of "processing workers" via Kubernetes HPA (Horizontal Pod Autoscaler) based on CPU/Memory utilization.
*   **Test Scenarios**:
    *   **Scenario**: Load test the system with 5 million synthetic messages and execute 50 concurrent natural language queries.
    *   **Expected Outcome**: Average response time remains under 2 seconds for the full RAG cycle.
*   **Affected Components**: `pgvector` storage, processing workers, Kubernetes deployment.
*   **Complexity**: High
*   **Dependencies**: Correct configuration of `files/server/docker-compose.pgvector.yml` and resource allocation in Kubernetes.
*   **Source References**: As identified in **Research Question: What integrations exist with external services?** regarding the use of `pgvector`.

---

### US-004: Data Retention Compliance (Operational)
**Story ID**: US-004  
**As a** Compliance Manager  
**I want to** ensure that when a message is deleted or a retention policy is triggered in Mattermost, the corresponding data is purged from the vector database  
**So that** the system adheres to legal and regulatory data governance requirements.

*   **Acceptance Criteria**:
    *   [ ] The system must listen for `POST_DELETED` and `CHANNEL_DELETED` events via the WebSocket/Event bus.
    *   [ ] Upon receipt of a deletion event, the system must immediately remove the corresponding embeddings and structured entities from Postgres/pgvector.
    *   [ ] Nightly reconciliation jobs must verify that the vector store does not contain IDs of messages deleted in the primary Mattermost SQL store.
*   **Test Scenarios**:
    *   **Scenario**: Delete a message in a Mattermost channel. 
    *   **Expected Outcome**: A direct query to the vector database for that `message_id` returns zero results within 30 seconds.
*   **Affected Components**: Event listener, `pgvector` storage, Data Governance module.
*   **Complexity**: Medium
*   **Dependencies**: Mattermost Data Retention Policies, `files/server/channels/api4/compliance.go`.
*   **Source References**: Based on **Research Question: What search and filtering capabilities are available?** which notes that search engines must manage data lifecycle to comply with retention policies.

---

### US-005: System Health & LLM Observability (Operational)
**Story ID**: US-005  
**As a** DevOps Engineer  
**I want to** monitor LLM token usage, API costs, and extraction error rates  
**So that** I can manage operational budgets and detect failures in the AI pipeline.

*   **Acceptance Criteria**:
    *   [ ] Export custom metrics to Prometheus for: `llm_tokens_consumed_total`, `llm_request_latency`, and `extraction_failure_count`.
    *   [ ] All LLM API failures (429s, 500s) must be captured in Sentry with full context (excluding PII).
    *   [ ] Implement a circuit breaker for LLM calls to prevent cascading failures if the AI provider is down.
*   **Test Scenarios**:
    *   **Scenario**: Simulate an LLM provider outage (503 error).
    *   **Expected Outcome**: Sentry receives the error alert, and the UI displays a "Service temporarily unavailable" message rather than a generic crash.
*   **Affected Components**: LLM synthesis layer, Monitoring (Prometheus/Sentry).
*   **Complexity**: Low
*   **Dependencies**: Prometheus and Sentry integration.
*   **Source References**: Referenced in the **Technology Stack** (Sentry, Prometheus) and the retry logic found in `files/server/channels/store/retrylayer/retrylayer.go`.

---

## Story Estimation

| Story ID | Complexity | Primary Dependency |
| :--- | :--- | :--- |
| **US-001** | High | Mattermost Authorization API (`authorization.go`) |
| **US-002** | Medium | WebSocket Event Bus Reliability |
| **US-003** | High | Infrastructure (Kubernetes + pgvector tuning) |
| **US-004** | Medium | Compliance/Retention API (`compliance.go`) |
| **US-005** | Low | Telemetry/Sentry setup |

---

## Verification Steps
1.  **Security Audit**: Run a script that attempts to query the AI using a session token for a "Guest" user and verify that no "Admin" channel data is returned.
2.  **Load Testing**: Use K6 or JMeter to simulate 100 concurrent users asking questions while 1,000 messages per minute are being ingested.
3.  **Integration Check**: Verify that `pgvector` indices are being updated by checking the `pg_stat_user_indexes` view after a bulk message import.
4.  **Compliance Check**: Trigger a Mattermost "Compliance Export" and manually verify that the AI's "Knowledge Base" contains no records that are absent from the compliance zip.

---

## Sources
- `files/server/channels/app/authorization.go` — Contains core logic for session-based permission checks.
- `files/server/channels/utils/policies-roles-mapping.json` — Defines the mapping of roles to specific system permissions.
- `files/server/channels/app/platform/websocket_router.go` — Manages real-time event routing, essential for the ingestion listener.
- `files/server/docker-compose.pgvector.yml` — Configuration for the vector-enabled PostgreSQL instance.
- `files/server/channels/api4/compliance.go` — Defines how the system handles data for legal and retention requirements.
- `files/server/channels/store/retrylayer/retrylayer.go` — Provides the pattern for handling transient failures in external service calls.
- `files/server/channels/app/post_helpers.go` — Logic for filtering post lists based on accessibility and time bounds.