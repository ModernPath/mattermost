# Infrastructure & Deployment Specification: AI Knowledge Base for Mattermost

This document defines the deployment topology, infrastructure requirements, and scaling strategy for the AI-powered knowledge base integration. It leverages Mattermost's existing Go-based architecture, PostgreSQL/pgvector storage, and cluster-aware eventing.

## 1. Deployment Topology

The system adopts a **Sidecar Worker Pattern**. Heavy LLM processing and embedding generation are decoupled from the core Mattermost server to prevent latency in real-time messaging.

### 1.1 High-Level Diagram
```mermaid
graph TD
    subgraph "Mattermost Cluster"
        MM[Mattermost Server]
        Plugin[AI Knowledge Plugin]
    end

    subgraph "Infrastructure"
        DB[(PostgreSQL + pgvector)]
        Cache[(Redis - Task Queue)]
        S3[Object Storage - File Ingestion]
    end

    subgraph "AI Processing Layer"
        Worker[AI Processing Worker]
        LLM[LLM Provider: OpenAI/Anthropic/Bedrock]
    end

    MM -- Events --> Plugin
    Plugin -- Enqueue --> Cache
    Worker -- Dequeue --> Cache
    Worker -- Extract/Embed --> LLM
    Worker -- Store --> DB
    Plugin -- Query --> DB
```

### 1.2 Component Placement
- **Mattermost Plugin**: Runs inside the Mattermost process. Handles UI integration, permission checks, and event listening (`files/server/channels/app/plugin_event.go`).
- **AI Processing Worker**: A standalone Go service. Handles the "Incremental processing pipeline" (summarization, entity extraction, embedding).
- **Vector Database**: PostgreSQL with the `pgvector` extension, as supported by existing infrastructure overrides (`files/server/docker-compose.pgvector.yml`).

---

## 2. Infrastructure Requirements

### 2.1 Storage Layer (PostgreSQL + pgvector)
The system requires PostgreSQL 13+ with the `pgvector` extension enabled.
- **Requirement**: `pgvector` for storing 1536-dimensional vectors (OpenAI standard) or 1024-dimensional (Mistral/Cohere).
- **Existing Support**: The architecture already includes a `pgvector` override for local development (`files/server/docker-compose.pgvector.yml`).
- **Configuration**: `MM_USE_PGVECTOR=true` must be set in the environment.

### 2.2 Messaging & Queue (Redis)
To handle the event-driven pipeline without losing data during spikes.
- **Requirement**: Redis 6.x+ for task queuing.
- **Existing Support**: Mattermost uses Redis for caching (`files/server/channels/store/localcachelayer`). This infrastructure will be extended to support a reliable task queue (e.g., using `river` or `asynq` in Go).

### 2.3 Compute Requirements
- **Mattermost Server**: Standard enterprise requirements (8 vCPU, 16GB RAM minimum for 1k-5k users).
- **AI Worker**: 2 vCPU, 4GB RAM (Horizontal scaling based on message volume).
- **LLM Connectivity**: Outbound HTTPS access to configured LLM providers (Anthropic, OpenAI, AWS Bedrock).

---

## 3. Scaling Strategy

### 3.1 Horizontal Scaling of Workers
The **AI Processing Worker** is stateless.
- **Strategy**: Scale workers based on the depth of the Redis task queue.
- **Implementation**: Kubernetes Horizontal Pod Autoscaler (HPA) targeting the `ai-worker` deployment based on custom metrics (queue length).

### 3.2 Database Partitioning
As the knowledge base grows (millions of messages):
- **Strategy**: Partition the `ai_knowledge_vectors` table by `TeamId` or `ChannelId`.
- **Reasoning**: Respects Mattermost's multi-tenant structure and improves index performance for semantic search.

### 3.3 Rate Limiting & Throttling
- **Strategy**: Implement a token bucket rate limiter at the `LLMGateway` component to prevent hitting LLM provider limits and to manage costs.

---

## 4. Components

### 4.1 AI Infrastructure Orchestrator
- **Name**: `AIInfraOrchestrator`
- **Responsibility**: Manages the lifecycle of the AI worker and its connection to the vector store.
- **Interfaces**: `InitAIStack()`, `GetWorkerStatus()`
- **Dependencies**: PostgreSQL, Redis
- **Files to Create**: 
    - `deploy/docker-compose.ai.yml`: Defines the worker and pgvector services.
    - `deploy/helm/mattermost-ai/values.yaml`: Kubernetes configuration.

### 4.2 Incremental Processing Pipeline
- **Name**: `KnowledgeIngestionWorker`
- **Responsibility**: Listens for `Post` events, extracts text, calls LLM for enrichment, and generates embeddings.
- **Interfaces**: `ProcessMessage(messageId string)`, `ProcessFile(fileId string)`
- **Dependencies**: `files/server/channels/app/channels.go` (for message access), `files/server/platform/services/remotecluster` (for event distribution logic).
- **Files to Create**: 
    - `server/platform/services/ai_worker/worker.go`
    - `server/platform/services/ai_worker/processor.go`

---

## 5. Implementation Checklist

### Infrastructure Setup
- [ ] **PostgreSQL Vector Support**: Modify production Helm charts to include `pgvector` image (`pgvector/pgvector:pg15`).
- [ ] **Redis Task Queue**: Initialize a new Redis namespace `ai_tasks` for the event-driven pipeline.
- [ ] **Secret Management**: Integrate Kubernetes Secrets for LLM API keys (OpenAI/Anthropic).

### Pipeline Implementation
- [ ] **Event Listener**: Implement a hook in `files/server/channels/app/plugin_event.go` to capture new messages.
- [ ] **Worker Logic**: Create the Go worker that consumes from Redis.
- [ ] **Embedding Logic**: Integrate with `files/server/platform/services/searchengine` to provide a unified search interface.

---

## 6. Verification

### 6.1 Acceptance Criteria
1. **Latency**: Message ingestion to vector store must complete in < 5 seconds for 95% of messages.
2. **Isolation**: High AI processing load must not increase Mattermost API response times (API4) by more than 50ms.
3. **Permissions**: A user must only receive "Ask your workspace" answers containing citations from channels they have `Read` access to (verified via `files/server/channels/app/channels.go`).

### 6.2 Test Cases
| Scenario | Expected Outcome | Source Reference |
| :--- | :--- | :--- |
| **Spike Load** | 1,000 messages sent in 10 seconds; queue absorbs load; workers scale. | `files/server/channels/jobs/jobs_watcher.go` |
| **Permission Boundary** | User A asks a question; answer excludes data from Private Channel B (User A is not a member). | `files/server/channels/app/channels.go` |
| **Vector Search** | Query "Why was X chosen?" returns relevant decision post with 0.8+ cosine similarity. | `files/server/docker-compose.pgvector.yml` |

---

## 7. Sources

- `files/server/docker-compose.pgvector.yml` — Defines the PostgreSQL vector extension environment used for semantic search support.
- `files/server/channels/app/plugin_event.go` — Core logic for broadcasting events across the cluster; used for triggering the ingestion pipeline.
- `files/server/channels/app/channels.go` — Primary application struct; used for permission checks and accessing message history.
- `files/server/channels/jobs/jobs_watcher.go` — Pattern for polling and dispatching background tasks; used as a template for the AI Worker.
- `files/server/channels/store/localcachelayer` — Documentation on cluster-aware invalidation; used to ensure the AI knowledge base stays synchronized across nodes.
- **Subsystem: Data Access Layer** — Provides the repository pattern used to abstract pgvector queries from business logic.
- **Subsystem: Enterprise Features** — Documents the search engine integration (Elasticsearch/OpenSearch) which this AI search will augment.