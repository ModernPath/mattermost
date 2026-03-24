# Data Specification: AI-Powered Knowledge Base API Contracts

This specification defines the database schema and API contracts for the "Organizational Memory" system, integrating AI-driven enrichment into the Mattermost ecosystem.

## 1. Architectural Overview
The system extends the Mattermost `v4` API. It utilizes an event-driven pipeline where `Post` events trigger LLM enrichment, storing results in a relational structure with `pgvector` support for semantic retrieval.

### Mermaid Entity Relationship Diagram
```mermaid
erDiagram
    POST ||--o| AI_POST_ENRICHMENT : "enriched_by"
    POST ||--o| AI_THREAD_SUMMARY : "summarizes"
    CHANNEL ||--o| AI_CHANNEL_SUMMARY : "rolling_summary"
    AI_POST_ENRICHMENT ||--o{ AI_KNOWLEDGE_NODE : "extracts"
    
    AI_KNOWLEDGE_NODE {
        uuid id PK
        string post_id FK
        string node_type "decision, action_item, topic"
        text content
        vector embedding "pgvector(1536)"
    }

    AI_POST_ENRICHMENT {
        string post_id PK, FK
        text raw_summary
        jsonb metadata "decisions, action_items"
        timestamp updated_at
    }

    AI_THREAD_SUMMARY {
        string root_id PK, FK
        text summary_text
        timestamp created_at
    }
```

---

## 2. Schema Changes

### 2.1 New Tables (PostgreSQL + pgvector)
Based on the existing `sqlstore` patterns identified in `files/server/channels/store/sqlstore/autotranslation_store.go`.

#### Table: `ai_knowledge_nodes`
Stores atomic units of knowledge (decisions, action items) with semantic embeddings.
| Column | Type | Constraints | Default |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(26)` | PRIMARY KEY | - |
| `post_id` | `VARCHAR(26)` | REFERENCES `Posts(Id)` ON DELETE CASCADE | - |
| `channel_id` | `VARCHAR(26)` | REFERENCES `Channels(Id)` | - |
| `node_type` | `VARCHAR(32)` | NOT NULL (decision, action_item, topic) | - |
| `content` | `TEXT` | NOT NULL | - |
| `embedding` | `VECTOR(1536)` | NOT NULL (OpenAI/Azure size) | - |
| `created_at` | `BIGINT` | NOT NULL | `(extract(epoch from now())*1000)` |

**Indexes:**
- `idx_ai_knowledge_vec`: HNSW index on `embedding` for cosine similarity.
- `idx_ai_knowledge_post`: B-tree on `post_id`.

#### Table: `ai_thread_summaries`
| Column | Type | Constraints | Default |
| :--- | :--- | :--- | :--- |
| `root_id` | `VARCHAR(26)` | PRIMARY KEY, REFERENCES `Posts(Id)` | - |
| `summary` | `TEXT` | NOT NULL | - |
| `model_version` | `VARCHAR(64)` | NOT NULL | - |
| `updated_at` | `BIGINT` | NOT NULL | - |

### 2.2 Migration SQL
```sql
-- Enable pgvector extension as referenced in files/server/docker-compose.pgvector.yml
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS ai_knowledge_nodes (
    id VARCHAR(26) PRIMARY KEY,
    post_id VARCHAR(26) NOT NULL REFERENCES Posts(Id) ON DELETE CASCADE,
    channel_id VARCHAR(26) NOT NULL REFERENCES Channels(Id) ON DELETE CASCADE,
    node_type VARCHAR(32) NOT NULL,
    content TEXT NOT NULL,
    embedding vector(1536) NOT NULL,
    created_at BIGINT NOT NULL
);

CREATE INDEX ON ai_knowledge_nodes USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_ai_nodes_channel ON ai_knowledge_nodes(channel_id);

CREATE TABLE IF NOT EXISTS ai_thread_summaries (
    root_id VARCHAR(26) PRIMARY KEY REFERENCES Posts(Id) ON DELETE CASCADE,
    summary TEXT NOT NULL,
    model_version VARCHAR(64) NOT NULL,
    updated_at BIGINT NOT NULL
);
```

---

## 3. API Endpoints

### 3.1 Semantic Search (Ask Your Workspace)
**Endpoint**: `POST /api/v4/ai/query`
**Description**: Performs RAG-based retrieval. Respects Mattermost permissions by filtering via `channel_id` memberships.

**Request Schema**:
```json
{
  "type": "object",
  "properties": {
    "query": { "type": "string", "minLength": 3 },
    "include_channels": { "type": "array", "items": { "type": "string" } },
    "filter_types": { "type": "array", "items": { "enum": ["decision", "action_item", "summary"] } }
  },
  "required": ["query"]
}
```

**Response Schema**:
```json
{
  "answer": "string",
  "citations": [
    {
      "post_id": "string",
      "content_snippet": "string",
      "channel_display_name": "string",
      "user_id": "string"
    }
  ],
  "confidence_score": "number"
}
```

### 3.2 Thread Intelligence
**Endpoint**: `GET /api/v4/posts/{post_id}/thread/ai-summary`
**Description**: Retrieves the LLM-generated summary and extracted entities for a thread.

**Example Response**:
```json
{
  "root_id": "zxcv1234...",
  "summary": "The team decided to migrate to PostgreSQL 15 next quarter.",
  "decisions": [
    { "id": "node_1", "content": "Migrate to PG15", "created_at": 1715000000 }
  ],
  "action_items": [
    { "assignee": "jdoe", "task": "Update docker-compose files" }
  ]
}
```

---

## 4. Implementation Details

### 4.1 Permission Enforcement
As identified in `files/server/channels/store/sqlstore/autotranslation_store.go`, queries must join with `ChannelMembers`.
- **Logic**: Every AI query must include a `WHERE channel_id IN (SELECT channelid FROM channelmembers WHERE userid = :current_user_id)`.

### 4.2 Data Consistency
- **Soft Deletes**: Follow the pattern in `files/server/channels/store/sqlstore/webhook_store.go`. If a `Post` is deleted, its `ai_knowledge_nodes` must be removed or flagged.
- **Event Listener**: Implement a Go-based worker using the `jobs_watcher.go` pattern (`files/server/channels/jobs/jobs_watcher.go`) to process posts asynchronously.

---

## 5. Verification Plan

### 5.1 Acceptance Criteria
- [ ] `POST /api/v4/ai/query` returns results only from channels the user is a member of.
- [ ] `pgvector` HNSW index is utilized during semantic search (verified via `EXPLAIN ANALYZE`).
- [ ] Thread summaries are updated incrementally when new messages are added to a thread.

### 5.2 Test Cases
| Scenario | Input | Expected Output |
| :--- | :--- | :--- |
| Unauthorized Access | Querying a private channel ID not joined | 403 Forbidden or Empty Results |
| Semantic Retrieval | "Why did we choose React?" | Answer with citations to relevant posts |
| Citation Integrity | Click citation in UI | Navigates to original `post_id` in Mattermost |

---

## 6. Sources

- `files/api/v4/source/posts.yaml` — Base schema for message entities.
- `files/server/docker-compose.pgvector.yml` — Reference for vector database extension.
- `files/server/channels/store/sqlstore/autotranslation_store.go` — Pattern for master/replica read-write separation and Squirrel query building.
- `files/server/channels/jobs/jobs_watcher.go` — Pattern for background job polling and processing.
- `files/server/channels/store/sqlstore/integrity.go` — Reference for parent-child relationship validation.
- `files/api/v4/source/compliance.yaml` — Pattern for audit-ready API response structures.
- `files/server/platform/shared/mfa/mfa.go` — Reference for high-entropy secret management.
- `files/server/channels/web/params.go` — Centralized parameter validation logic.