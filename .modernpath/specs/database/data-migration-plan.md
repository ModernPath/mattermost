# Data Specification: Mattermost-to-Knowledge-Base Migration Plan

## 1. Project Overview
This specification details the migration of existing Mattermost conversation data (Posts, Threads, Channels) into a structured, AI-enriched Knowledge Base (KB). The target architecture utilizes **PostgreSQL** for relational/graph data and **pgvector** for semantic embeddings.

## 2. Target Schema Design

The migration target involves three primary layers:
1.  **Reference Layer**: Mirroring Mattermost IDs to maintain citations.
2.  **Enrichment Layer**: Storing LLM-extracted summaries, decisions, and action items.
3.  **Vector Layer**: Storing embeddings for Retrieval-Augmented Generation (RAG).

### 2.1 Mermaid ER Diagram
```mermaid
erDiagram
    MATTERMOST_POST ||--o| KB_SUMMARY : "summarizes"
    MATTERMOST_POST ||--o{ KB_DECISION : "contains"
    MATTERMOST_POST ||--o{ KB_ACTION_ITEM : "assigns"
    KB_SUMMARY ||--o{ KB_EMBEDDING : "has_vector"
    MATTERMOST_CHANNEL ||--o{ KB_CHANNEL_ROLLUP : "weekly_summary"
    
    KB_SUMMARY {
        uuid id PK
        string post_id FK "References Mattermost Posts"
        text content_summary
        string tone
        timestamp created_at
    }

    KB_EMBEDDING {
        uuid id PK
        uuid parent_id FK "References KB_SUMMARY or KB_DECISION"
        vector embedding "1536 dims for OpenAI"
        text chunk_text
        jsonb metadata "Permissions/Context"
    }

    KB_DECISION {
        uuid id PK
        string post_id FK
        text decision_text
        string decider_user_id
        timestamp decided_at
    }
```

### 2.2 Table Definitions

#### Table: `kb_summaries`
| Column | Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | PRIMARY KEY | `gen_random_uuid()` | Unique identifier for the summary. |
| `post_id` | `VARCHAR(26)` | UNIQUE, NOT NULL | - | References Mattermost `Posts.Id`. |
| `thread_id` | `VARCHAR(26)` | INDEXED | - | References Mattermost `Posts.RootId`. |
| `content` | `TEXT` | NOT NULL | - | The LLM-generated summary. |
| `processed_at` | `TIMESTAMP` | - | `now()` | When the AI enrichment occurred. |

#### Table: `kb_embeddings`
| Column | Type | Constraints | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | PRIMARY KEY | `gen_random_uuid()` | - |
| `source_id` | `VARCHAR(26)` | INDEXED | - | Link back to Mattermost `PostId`. |
| `embedding` | `vector(1536)` | NOT NULL | - | Vector data (e.g., OpenAI `text-embedding-3-small`). |
| `channel_id` | `VARCHAR(26)` | INDEXED | - | For permission-scoped filtering. |
| `delete_at` | `BIGINT` | - | `0` | Soft-delete flag mirrored from Mattermost. |

**Indexes:**
- `CREATE INDEX idx_kb_embeddings_vector ON kb_embeddings USING hnsw (embedding vector_cosine_ops);` (Optimized for semantic search).

### 2.3 Migration SQL (DDL)
```sql
-- Enable pgvector extension as referenced in files/server/docker-compose.pgvector.yml
CREATE EXTENSION IF NOT EXISTS vector;

-- Create Knowledge Base Schema
CREATE TABLE IF NOT EXISTS kb_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id VARCHAR(26) UNIQUE NOT NULL,
    thread_id VARCHAR(26),
    content TEXT NOT NULL,
    processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kb_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id VARCHAR(26) NOT NULL,
    decision_text TEXT NOT NULL,
    decider_id VARCHAR(26),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kb_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id VARCHAR(26) NOT NULL,
    channel_id VARCHAR(26) NOT NULL,
    embedding vector(1536),
    chunk_text TEXT,
    delete_at BIGINT DEFAULT 0
);
```

## 3. Migration Pipeline Strategy

The migration follows the **Incremental Processing Pipeline** constraint.

### 3.1 Phase 1: Historical Backfill (Batch)
1.  **Extraction**: Query `Posts` table where `DeleteAt = 0` (Soft-delete pattern from `files/server/channels/store/sqlstore/webhook_store.go`).
2.  **Transformation**: Group posts by `RootId` to reconstruct threads.
3.  **Enrichment**: Send thread clusters to LLM for summary and decision extraction.
4.  **Loading**: Insert into `kb_summaries` and generate vectors for `kb_embeddings`.

### 3.2 Phase 2: Real-time Synchronization (Event-Driven)
- **Listener**: Utilize the existing `jobs_watcher.go` pattern (`files/server/channels/jobs/jobs_watcher.go`) to detect new posts.
- **Trigger**: On `Post` creation, dispatch a background job to the AI worker.

## 4. API Endpoints for Migration Management

### Endpoint: `POST /api/v1/migration/backfill`
Triggers the historical data processing.

**Request Schema:**
```json
{
  "channel_ids": ["string"],
  "start_timestamp": 0,
  "force_reprocess": false
}
```

**Response Schema:**
```json
{
  "job_id": "string",
  "status": "accepted",
  "estimated_post_count": 1500
}
```

## 5. Verification & Testing

### 5.1 Acceptance Criteria
- [ ] **Data Integrity**: Every record in `kb_summaries` must have a valid `post_id` existing in the Mattermost `Posts` table.
- [ ] **Permission Compliance**: Retrieval queries must include a `channel_id` filter to respect Mattermost permissions (`api/v4/source/channels.yaml`).
- [ ] **Soft-Delete Sync**: If a post is deleted in Mattermost (`DeleteAt > 0`), the corresponding `kb_embeddings` record must be updated to `delete_at > 0`.

### 5.2 Test Cases
| ID | Scenario | Expected Outcome | Source Reference |
| :--- | :--- | :--- | :--- |
| TC-1 | Migrate Thread with 5 posts | One `kb_summary` created, 5 `kb_embeddings` entries. | `api/v4/source/posts.yaml` |
| TC-2 | Migrate Deleted Post | `kb_embeddings.delete_at` matches `Posts.DeleteAt`. | `sqlstore/webhook_store.go` |
| TC-3 | Semantic Search Query | Returns results only for channels the user has access to. | `api/v4/source/channels.yaml` |

## 6. Dependencies
1.  **Pre-requisite**: `pgvector` extension must be active in the PostgreSQL instance (`files/server/docker-compose.pgvector.yml`).
2.  **Pre-requisite**: LLM Provider API keys (OpenAI/Anthropic) configured in the environment.
3.  **Post-condition**: Search UI must be updated to query `kb_embeddings` via cosine similarity.

## 7. Sources
- `files/server/docker-compose.pgvector.yml` — Confirms pgvector support for embeddings.
- `files/server/channels/store/sqlstore/webhook_store.go` — Establishes the soft-delete pattern (`DeleteAt`) and Squirrel query builder usage.
- `files/api/v4/source/posts.yaml` — Defines the source entity structure for messages.
- `files/api/v4/source/channels.yaml` — Defines the permission and relationship structure for data access.
- `files/server/channels/jobs/jobs_watcher.go` — Provides the architectural pattern for background job processing.
- `files/server/channels/store/sqlstore/integrity.go` — Reference for parent-child relationship validation logic.