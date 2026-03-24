# Integration Architecture Specification: AI Knowledge Base for Mattermost

This document specifies the integration architecture for transforming Mattermost conversations into a structured, queryable knowledge base. It leverages Mattermost's existing layered architecture, event-driven patterns, and database abstractions.

## 1. System Overview
The system consists of an **Incremental Processing Pipeline** that reacts to Mattermost events, extracts semantic data using LLMs, and stores it in a dual-schema storage system (Vector + Relational).

```mermaid
graph TD
    subgraph Mattermost Core
        A[Post/File Events] --> B[Plugin Hooks]
        B --> C[Internal Event Bus]
    end

    subgraph Knowledge Engine
        C --> D[Ingestion Worker]
        D --> E[LLM Extraction Service]
        E --> F[Embedding Generator]
        F --> G[(pgvector + Postgres)]
    end

    subgraph User Interface
        H[Webapp Plugin] --> I[REST API v4 Extension]
        I --> J[RAG Retrieval Layer]
        J --> G
        J --> K[LLM Synthesis]
        K --> H
    end
```

---

## 2. Components

### 2.1 Event Ingestion Service (Server Extension)
- **Responsibility**: Listen for real-time message and file events and enqueue them for processing.
- **Interfaces**: Implements `Hooks` interface (e.g., `MessageHasBeenPosted`).
- **Dependencies**: `Channels Core` for event triggers, `Job Scheduler` for background task handoff.
- **Files to Modify**: 
    - `server/channels/app/plugin_api.go`: To expose new ingestion hooks.
    - `server/channels/app/post.go`: To ensure post events are captured.
- **Implementation**:
    - [ ] Hook into `MessageHasBeenPosted` and `FileUploaded`.
    - [ ] Filter out system messages and bot loops.
    - [ ] Enqueue a `KnowledgeBaseIngestionJob` via the `Job Scheduler` (`server/channels/jobs/schedulers.go`).

### 2.2 AI Extraction & Embedding Worker
- **Responsibility**: Process queued messages to extract summaries, decisions, and action items; generate vector embeddings.
- **Interfaces**: Internal Job Worker API.
- **Dependencies**: External LLM APIs (Anthropic/OpenAI), `pgvector` for storage.
- **Files to Create**:
    - `server/platform/services/ai/extractor.go`: Logic for LLM prompting.
    - `server/platform/services/ai/embeddings.go`: Logic for vector generation.
- **Implementation**:
    - [ ] Implement `extractor.go` using a structured prompt to return JSON (Decisions, Summaries).
    - [ ] Integrate with `pgvector` using the existing override pattern in `server/docker-compose.pgvector.yml`.
    - [ ] Store message content + metadata (ChannelID, TeamID, UserID) in the vector store.

### 2.3 Retrieval-Augmented Generation (RAG) Layer
- **Responsibility**: Execute permission-aware semantic searches and synthesize answers with citations.
- **Interfaces**: `GET /api/v4/ai/query`, `GET /api/v4/ai/summaries/{channel_id}`.
- **Dependencies**: `Data Access Layer` for permission checks, `sqlx` for vector queries.
- **Files to Create/Modify**:
    - `server/channels/api4/ai.go`: New REST endpoints.
    - `server/channels/store/sqlstore/ai_store.go`: SQL queries for semantic search.
- **Implementation**:
    - [ ] Implement permission filtering: Queries must include `WHERE channel_id IN (SELECT channel_id FROM channel_members WHERE user_id = :current_user)`.
    - [ ] Implement "Citation" logic by returning `PostId` and `FileId` alongside LLM-generated text.

### 2.4 UI Integration (Webapp Plugin)
- **Responsibility**: Provide the "Ask your workspace" interface and display rolling summaries.
- **Interfaces**: React Components, Mattermost Plugin Webapp SDK.
- **Implementation**:
    - [ ] Create a "Knowledge Base" sidebar icon and search modal.
    - [ ] Implement a "Summary" tab in the Channel Header.

---

## 3. Communication Patterns

### 3.1 Event-Driven Ingestion
The system uses the **Asynchronous Job Scheduling** pattern identified in `server/channels/jobs/jobs_watcher.go`. 
1. `Post` is created in `server/channels/app/post.go`.
2. A plugin hook triggers an asynchronous job.
3. The `JobWatcher` picks up the task to avoid blocking the main message-delivery thread.

### 3.2 Real-Time UI Updates
For "rolling summaries," the system will utilize the **WebSocket Hub** (`server/channels/app/web_hub.go`).
- When a weekly summary is generated, the server broadcasts a `KNOWLEDGE_BASE_SUMMARY_UPDATED` event to all members of that channel via `hub.Publish()`.

---

## 4. Security & Permissions
**Constraint**: Answers must only include data accessible to the user.
- **Strategy**: Every vector search query must be joined with the `ChannelMembers` table.
- **Reference**: Follow the pattern in `server/channels/store/localcachelayer/user_layer.go` to ensure membership data is retrieved efficiently from the cache before querying the database.

---

## 5. Implementation Checklist

### Phase 1: Infrastructure
- [ ] Enable `pgvector` in the local development environment using `MM_USE_PGVECTOR=true` as seen in `server/docker-compose.pgvector.yml`.
- [ ] Create database migrations for `AiKnowledge` and `AiEmbeddings` tables using the `sqlx` pattern.

### Phase 2: Ingestion Pipeline
- [ ] Implement a background worker that consumes `Post` objects.
- [ ] Integrate an LLM provider (e.g., Anthropic) via a secure configuration setting in `server/config/config.go`.

### Phase 3: Retrieval & UI
- [ ] Create the REST API v4 extension for querying.
- [ ] Build the React-based "Ask your workspace" interface.

---

## 6. Verification

### 6.1 Component Verification
- **Ingestion**: Post a message in a channel and verify a new entry appears in the `AiKnowledge` table with extracted entities.
- **Permissions**: Query the AI as a user who is *not* in a private channel; verify no data from that private channel is included in the RAG context.
- **Citations**: Ensure the LLM output contains valid `PostId` links that resolve to the original message in the Mattermost UI.

### 6.2 Test Scenarios
| Scenario | Input | Expected Output |
| :--- | :--- | :--- |
| Semantic Search | "Why did we choose Postgres?" | Answer explaining the choice + link to the specific thread. |
| Permission Isolation | User A asks about Private Channel X (User A is not a member). | "I don't have information on that topic." |
| Rolling Summary | Weekly trigger for Channel Y. | A summary post created in the channel by the AI Bot. |

---

## 7. Sources
The following files and documents from the Mattermost codebase were used to derive this architecture:

### Core Logic & API
- `server/channels/app/channels.go`: Primary application struct and lifecycle management.
- `server/channels/app/post.go`: Core message handling logic.
- `server/channels/api4/api.go`: Entry point for REST API v4 definitions.
- `server/channels/app/web_hub.go`: WebSocket event broadcasting (Hub pattern).

### Infrastructure & Storage
- `server/docker-compose.pgvector.yml`: Configuration for vector database support.
- `server/channels/store/localcachelayer/`: Patterns for cluster-aware caching and invalidation.
- `server/channels/store/retrylayer/retrylayer.go`: Transparent retry logic for database operations.
- `server/channels/config/config.go`: Central configuration management (Environment variables, JSON).

### Background Tasks
- `server/channels/jobs/jobs_watcher.go`: Polling and dispatching background jobs.
- `server/channels/jobs/schedulers.go`: Orchestration of scheduled tasks.

### Subsystem Documentation
- **System Architecture and Technology Stack**: Overview of the layered architecture (Interface, Application, Infrastructure).
- **Subsystem: Channels Core**: Details on user, team, and post management.
- **Subsystem: Data Access Layer**: Details on the Repository pattern and `sqlx` usage.