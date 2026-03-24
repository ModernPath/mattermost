# Architecture Specification: Mattermost AI Knowledge Base (Organizational Memory)

This document specifies the high-level system architecture for transforming Mattermost conversations into a structured, queryable knowledge base. The architecture leverages Mattermost’s existing layered design and event-driven capabilities to ensure scalability, security, and real-time updates.

---

## 1. System Overview

The system operates as an **Incremental Processing Pipeline** integrated into the Mattermost "Channels Core." It captures real-time communication events, processes them via Large Language Models (LLMs), and stores enriched data in a hybrid Relational-Vector database.

### High-Level Data Flow
1.  **Event Capture**: Mattermost Plugin hooks capture new posts/threads.
2.  **Queueing**: Events are pushed to the internal `Job Scheduler`.
3.  **Extraction**: Workers invoke LLMs to generate summaries, identify decisions, and extract entities.
4.  **Embedding**: Text chunks are converted to vectors using an embedding model.
5.  **Storage**: Metadata is stored in standard Postgres tables; embeddings are stored in `pgvector`.
6.  **Retrieval**: Users query via a "Ask your workspace" UI; the system performs RAG (Retrieval-Augmented Generation) while enforcing Mattermost's permission model.

---

## 2. Components

### 2.1 Knowledge Ingestion Engine (Plugin Layer)
- **Name**: `KnowledgeIngestor`
- **Responsibility**: Intercepts real-time messaging events and filters them for processing.
- **Interfaces**: Implements `plugin.Hooks` (specifically `MessageWillBePosted` and `OnPostSave`).
- **Dependencies**: Mattermost Plugin API, `Channels Core`.
- **Files to Create/Modify**:
    - `plugins/ai_memory/server/plugin.go`: Main entry point for event hooks.
    - `plugins/ai_memory/server/manifest.json`: Plugin definition.
- **Source Reference**: Follows the pattern in `files/server/channels/app/plugin_event.go` for cluster-wide event broadcasting.

### 2.2 AI Processing Pipeline (Job Layer)
- **Name**: `AIJobWorker`
- **Responsibility**: Asynchronous processing of message batches. Performs summarization and entity extraction.
- **Interfaces**: Implements `jobs.Worker` interface.
- **Dependencies**: `Job Scheduler`, External LLM API (OpenAI/Anthropic/Mistral).
- **Files to Create/Modify**:
    - `files/server/channels/jobs/ai_memory/worker.go`: Logic for LLM interaction.
    - `files/server/channels/jobs/ai_memory/scheduler.go`: Logic for batching threads/channels.
- **Source Reference**: Extends the background task pattern found in `files/server/channels/jobs/jobs_watcher.go`.

### 2.3 Hybrid Storage Layer (Infrastructure Layer)
- **Name**: `KnowledgeStore`
- **Responsibility**: Persists relational data (links, timelines) and vector data (semantic embeddings).
- **Interfaces**: `Store` interface extension for `pgvector`.
- **Dependencies**: PostgreSQL with `pgvector` extension.
- **Files to Create/Modify**:
    - `files/server/channels/store/sqlstore/knowledge_store.go`: SQL implementations for knowledge tables.
    - `files/server/docker-compose.pgvector.yml`: Ensure `pgvector/pgvector:pg15` is utilized as documented in **Research: Deployment & Infrastructure**.
- **Source Reference**: Adheres to the Repository Pattern in `files/server/channels/store/localcachelayer`.

### 2.4 RAG Query Engine (Application Layer)
- **Name**: `WorkspaceQueryService`
- **Responsibility**: Handles "Ask your workspace" queries. Performs semantic search, filters results by user permissions, and synthesizes answers with citations.
- **Interfaces**: REST API v4 endpoints (e.g., `POST /api/v4/ai/query`).
- **Dependencies**: `KnowledgeStore`, `Channels Core` (for permission checks).
- **Files to Create/Modify**:
    - `files/server/channels/api4/ai_query.go`: API handlers.
    - `files/server/channels/app/ai_query_logic.go`: Business logic for RAG.
- **Source Reference**: Uses permission validation logic found in `files/server/channels/app/channels.go`.

---

## 3. Implementation Checklist

### Phase 1: Infrastructure & Ingestion
- [ ] **Database Setup**: Enable `pgvector` in the local development environment.
    - *Success Criteria*: `SELECT * FROM pg_extension WHERE extname = 'vector';` returns a result.
- [ ] **Event Hook**: Implement `OnPostSave` in the new AI Memory plugin.
    - *Success Criteria*: Every message posted in a public channel triggers a log entry in `mlog`.
- [ ] **Schema Definition**: Create tables for `KnowledgeBaseEntries` (relational) and `KnowledgeEmbeddings` (vector).

### Phase 2: Processing Pipeline
- [ ] **Job Registration**: Register the `AI_MEMORY_JOB` in the Mattermost Job Scheduler.
- [ ] **LLM Integration**: Implement a client for one of the supported providers (e.g., Anthropic or OpenAI).
    - *Success Criteria*: A job successfully transforms a thread of 10 messages into a 2-sentence summary.
- [ ] **Embedding Generation**: Implement text-to-vector conversion for message chunks.

### Phase 3: Retrieval & UI
- [ ] **Permission-Aware Search**: Implement a SQL query that joins `KnowledgeEmbeddings` with `ChannelMembers` to ensure users only see data they have access to.
- [ ] **RAG Implementation**: Create the synthesis prompt that includes retrieved context and mandates citations (e.g., `[Post ID: xyz]`).
- [ ] **Webapp Integration**: Add a search bar/bot interface to the Mattermost UI.

---

## 4. Verification & Testing

### 4.1 Unit Testing
- **Knowledge Extraction**: Test the LLM parser with mock chat data to ensure "Decisions" and "Action Items" are correctly identified.
- **Permission Filtering**: Verify that the `KnowledgeStore` returns zero results when a user queries a channel they haven't joined.

### 4.2 Integration Scenarios
- **Scenario**: A user asks "Why did we choose Postgres?"
    - **Expected Outcome**: The system retrieves messages from the "Architecture" channel where Postgres was discussed, sends them to the LLM, and returns a summary citing the specific posts from the Lead Architect.
- **Scenario**: A message is deleted in Mattermost.
    - **Expected Outcome**: The `KnowledgeIngestor` receives a delete event and removes the corresponding entry/embedding from the `KnowledgeStore`.

### 4.3 E2E Verification (Playwright)
- **File**: `files/e2e-tests/playwright/ai_memory_test.ts`
- **Test Case**: 
    1. Create a private channel.
    2. Post a "Decision: Use Go for the backend."
    3. User B (not in channel) asks "What was the backend decision?" -> Result: "I don't know."
    4. User A (in channel) asks the same -> Result: "Go was chosen [Link to Post]."

---

## 5. Dependencies
1. **Upstream**: Mattermost Server (Go) must be running with Plugin API enabled.
2. **Database**: PostgreSQL 13+ with `pgvector` extension.
3. **External**: Access to an LLM provider (OpenAI/Anthropic) or local LLM (Mistral/Ollama).

---

## 6. Sources

The following files and documents from the codebase research informed this specification:

- `files/server/channels/app/channels.go` — Primary application struct and lifecycle management.
- `files/server/channels/app/plugin_event.go` — Pattern for handling and broadcasting plugin-driven events.
- `files/server/channels/jobs/jobs_watcher.go` — Infrastructure for background task polling and dispatching.
- `files/server/docker-compose.pgvector.yml` — Configuration for enabling vector search capabilities in Postgres.
- `files/server/channels/store/localcachelayer` — Implementation of the layered repository pattern for data access.
- `files/server/channels/web/web.go` — Entry point for HTTP routing and API v4 initialization.
- `files/server/channels/app/notification.go` — Logic for event-driven notifications (mentions/threads).
- `files/server/channels/store/errors.go` — Structured error handling patterns for the store layer.
- **Architecture Overview: Mattermost** — Documented layered approach (Interface -> Application -> Infrastructure).
- **Subsystem: Configuration Management** — Logic for handling `MM_` environment variables for LLM API keys.