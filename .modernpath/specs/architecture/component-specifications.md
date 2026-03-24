# Architecture Specification: AI-Powered Knowledge Base Components

This document defines the detailed component specifications for transforming Mattermost conversations into a structured, queryable knowledge base using LLMs and vector storage.

## System Overview
The system operates as a Mattermost Plugin and background service, leveraging the existing **Channels Core** for data access and the **Job Scheduler** for asynchronous AI processing.

```mermaid
graph TD
    A[Mattermost Event] -->|Post Hook| B[Ingestion Service]
    B -->|Queue| C[AI Processing Worker]
    C -->|LLM Extraction| D[Knowledge Store]
    D -->|pgvector| E[(Postgres)]
    F[User Query] -->|Plugin API| G[RAG Engine]
    G -->|Permission Filter| H[Channel/Member Store]
    H -->|Context| G
    G -->|Semantic Search| D
    G -->|Synthesis| I[LLM Answer + Citations]
    I -->|WebSocket| J[Mattermost UI]
```

---

## 1. Component: AI Ingestion Service
**Responsibility**: Captures real-time messaging events and files, filtering for relevant content to be indexed.

- **Interfaces**:
    - `Hooks.MessageHasBeenPosted(post *model.Post)`: Mattermost plugin hook for real-time ingestion.
    - `IngestChannelHistory(channelID string)`: Batch interface for backfilling data.
- **Dependencies**:
    - **Channels Core**: For accessing post metadata and file attachments (`files/server/channels/app/channels.go`).
    - **Job Scheduler**: To enqueue processing tasks without blocking the message bus (`files/server/channels/jobs/jobs_watcher.go`).
- **Files to Create/Modify**:
    - `server/plugin/ingestion/hook.go`: Implementation of message hooks.
    - `server/plugin/ingestion/filter.go`: Logic to exclude bot messages or system posts.

### Implementation Checklist
- [ ] Implement `MessageHasBeenPosted` hook to capture new threads.
- [ ] Implement logic to detect "Thread Completion" (e.g., no activity for X hours) to trigger thread summarization.
- [ ] Add permission check to ensure only public or authorized private channels are ingested.

### Verification
- **Test Case**: Post a message in a watched channel.
- **Expected Outcome**: A new entry appears in the `AiProcessingJob` table within 5 seconds.
- **Source Ref**: `files/server/channels/app/plugin.go` (Plugin lifecycle management).

---

## 2. Component: AI Processing Worker
**Responsibility**: Performs the "heavy lifting"—calling LLMs for summarization, entity extraction, and generating embeddings.

- **Interfaces**:
    - `ProcessTask(taskID string)`: Main execution loop for the background worker.
    - `LLMClient.Summarize(text string)`: Interface for external LLM providers (Anthropic/OpenAI).
- **Dependencies**:
    - **External AI APIs**: Anthropic/OpenAI/Bedrock as configured.
    - **Platform Services**: For secure storage of API keys (`files/server/config`).
- **Files to Create/Modify**:
    - `server/platform/services/ai/worker.go`: Background job implementation.
    - `server/platform/services/ai/extractors/`: Specific logic for decisions, action items, and summaries.

### Implementation Checklist
- [ ] Integrate with `pgvector` for embedding generation.
- [ ] Implement retry logic with exponential backoff for LLM API rate limits (referencing `files/server/channels/store/retrylayer/retrylayer.go`).
- [ ] Implement "Entity Linking" to map extracted topics to Mattermost UserIDs and ChannelIDs.

### Verification
- **Test Case**: Process a thread containing a clear decision (e.g., "We decided to use Postgres").
- **Expected Outcome**: The `KnowledgeStore` contains a record of type `DECISION` linked to the correct `PostID`.

---

## 3. Component: Knowledge Store (Data Layer)
**Responsibility**: Persists enriched data and provides semantic search capabilities using vector embeddings.

- **Interfaces**:
    - `SaveEnrichment(data *KnowledgeNode)`: Stores summaries/entities.
    - `SearchSemantic(queryVector []float32, filters SearchFilters)`: Performs vector similarity search.
- **Dependencies**:
    - **PostgreSQL**: Primary database with `pgvector` extension enabled.
    - **Docker Infrastructure**: Must use the pgvector-enabled image (`files/server/docker-compose.pgvector.yml`).
- **Files to Create/Modify**:
    - `server/channels/store/sqlstore/ai_knowledge_store.go`: SQL implementation for knowledge tables.
    - `server/channels/store/localcachelayer/ai_cache.go`: Caching layer for frequent knowledge queries.

### Implementation Checklist
- [ ] Define schema for `AiKnowledgeNodes` (ID, PostID, ChannelID, Embedding, ContentType, Metadata).
- [ ] Implement HNSW or IVFFlat index on the embedding column for performant retrieval.
- [ ] Create migration scripts to enable `pgvector` in existing Mattermost DB.

### Verification
- **Acceptance Criteria**: Semantic search returns relevant posts even if keywords don't match exactly (e.g., "database" matches "Postgres").
- **Source Ref**: `files/server/docker-compose.pgvector.yml` (Configuration for vector support).

---

## 4. Component: RAG Query Engine
**Responsibility**: Orchestrates the retrieval-augmented generation process, ensuring answers are grounded in retrieved context and respect user permissions.

- **Interfaces**:
    - `Ask(userID string, query string)`: Main entry point for user questions.
    - `GetContext(query string, userID string)`: Retrieves relevant snippets.
- **Dependencies**:
    - **Channel/Member Store**: To verify the user has access to the source messages (`files/server/channels/store/localcachelayer/user_layer.go`).
    - **LLM Synthesis Layer**: To format the final answer.
- **Files to Create/Modify**:
    - `server/plugin/api/query_handler.go`: REST endpoint for "Ask your workspace".
    - `server/plugin/rag/engine.go`: Orchestration logic.

### Implementation Checklist
- [ ] **Permission Filter**: Before querying the vector DB, fetch the list of `ChannelIDs` the user is a member of.
- [ ] **Citation Generator**: Append `PostID` and `ChannelName` to every claim made by the LLM.
- [ ] **Hallucination Guard**: Implement a system prompt that instructs the LLM to say "I don't know" if the retrieved context is insufficient.

### Verification
- **Test Case**: User A asks a question about a private channel they are NOT in.
- **Expected Outcome**: The system returns "No information found" or answers only using public data.
- **Source Ref**: `files/server/channels/web/oauth.go` (For user context/session handling).

---

## 5. Component: UI Integration (RHS & Slash Commands)
**Responsibility**: Provides the user interface for interacting with the AI within the Mattermost client.

- **Interfaces**:
    - `/ask` Slash Command: Quick entry for queries.
    - Right-Hand Sidebar (RHS): Persistent chat interface for deep dives.
- **Dependencies**:
    - **Mattermost Webapp SDK**: For UI components.
    - **WebSocket Hub**: For streaming LLM responses (`files/server/channels/app/web_hub.go`).
- **Files to Create/Modify**:
    - `webapp/src/components/rhs_ai_chat/`: React components for the sidebar.
    - `server/plugin/command/ask.go`: Slash command handler.

### Implementation Checklist
- [ ] Implement "Follow-up" query support in the RHS.
- [ ] Add "View Original Message" buttons next to AI citations.
- [ ] Implement a "Rolling Summary" widget for channel headers.

### Verification
- **Integration Scenario**: User types `/ask Why did we choose React?`. The RHS opens, shows a "thinking" state, then displays the answer with clickable links to the original discussion.

---

## Implementation Checklist & Dependencies

### Prerequisites
- [ ] Mattermost Server 9.x+ (Go 1.21+).
- [ ] PostgreSQL 13+ with `pgvector` installed.
- [ ] Valid API keys for LLM providers.

### Sequence of Work
1.  **Infrastructure**: Update `docker-compose.pgvector.yml` and run migrations.
2.  **Data Layer**: Implement `AiKnowledgeStore` and SQL schemas.
3.  **Ingestion**: Implement `OnPostCreated` hooks and Job Scheduler integration.
4.  **Processing**: Build the AI Worker and LLM client wrappers.
5.  **Retrieval**: Build the RAG Engine with permission filtering.
6.  **UI**: Build the Webapp RHS and Slash commands.

---

## Sources
- `files/server/channels/app/channels.go` — Primary application struct and lifecycle management.
- `files/server/channels/app/plugin.go` — Plugin hook definitions and management.
- `files/server/channels/jobs/jobs_watcher.go` — Background job polling and dispatching logic.
- `files/server/docker-compose.pgvector.yml` — Configuration for enabling vector search in Postgres.
- `files/server/channels/app/web_hub.go` — WebSocket hub for real-time UI updates.
- `files/server/channels/store/localcachelayer/user_layer.go` — User and channel membership caching for permission checks.
- `files/server/channels/web/oauth.go` — Session and authentication handling for API requests.
- **Subsystem: Channels Core** — Overview of how Mattermost handles messaging and teams.
- **Subsystem: Data Access Layer** — Documentation on the Repository pattern used for stores.