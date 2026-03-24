# Data Specification: AI-Powered Knowledge Base ERD

This specification defines the relational and vector database extensions required to transform Mattermost conversations into a structured, queryable organizational memory. It builds upon the existing Mattermost Data Access Layer (DAL) and integrates `pgvector` for semantic retrieval.

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    %% Existing Mattermost Entities
    USER ||--o{ POST : "authors"
    CHANNEL ||--o{ POST : "contains"
    POST ||--o{ POST : "parent_of (threads)"
    POST ||--o{ FILE_INFO : "has_attachments"
    TEAM ||--o{ CHANNEL : "contains"
    USER ||--o{ CHANNEL_MEMBER : "belongs_to"
    CHANNEL ||--o{ CHANNEL_MEMBER : "has_members"

    %% New AI Enrichment Entities
    POST ||--o{ AI_EMBEDDING : "is_vectorized_in"
    POST ||--o{ AI_EXTRACTION : "is_source_for"
    
    THREAD_SUMMARY }o--|| POST : "summarizes_root"
    CHANNEL_SUMMARY }o--|| CHANNEL : "summarizes_period"
    
    AI_EXTRACTION }o--|| USER : "assigned_to (action_items)"
    AI_EXTRACTION ||--o{ AI_CITATION : "references"
    AI_CITATION }o--|| POST : "links_to"

    AI_EMBEDDING {
        uuid id PK
        string post_id FK
        vector embedding "1536-dim"
        text content_snapshot
        timestamp created_at
    }

    AI_EXTRACTION {
        uuid id PK
        string source_post_id FK
        string extraction_type "decision | action_item | topic"
        text content
        string assignee_id FK "optional"
        timestamp extracted_at
    }

    THREAD_SUMMARY {
        uuid id PK
        string root_post_id FK
        text summary_text
        jsonb key_points
        timestamp updated_at
    }

    CHANNEL_SUMMARY {
        uuid id PK
        string channel_id FK
        string interval "daily | weekly"
        timestamp start_at
        timestamp end_at
        text summary_text
        timestamp generated_at
    }

    AI_CITATION {
        uuid id PK
        uuid extraction_id FK
        string post_id FK
        float confidence_score
    }
```

---

## 2. Schema Changes

### 2.1 Table: `ai_embeddings`
Stores the vector representation of messages for RAG (Retrieval-Augmented Generation).
- **Columns**:
    - `id`: `UUID` (Primary Key, Default: `gen_random_uuid()`)
    - `post_id`: `VARCHAR(26)` (Foreign Key -> `Posts.Id`, NOT NULL)
    - `embedding`: `VECTOR(1536)` (For OpenAI `text-embedding-3-small` or equivalent, NOT NULL)
    - `content_snapshot`: `TEXT` (Snapshot of post content at time of embedding, NOT NULL)
    - `created_at`: `TIMESTAMPTZ` (Default: `now()`)
- **Indexes**:
    - `idx_ai_embeddings_post_id`: B-Tree on `post_id`
    - `idx_ai_embeddings_vector`: HNSW on `embedding` (Distance metric: `cosine`)
- **Constraints**:
    - Cascade delete on `post_id`.

### 2.2 Table: `ai_extractions`
Stores structured data like decisions and action items extracted by the LLM.
- **Columns**:
    - `id`: `UUID` (Primary Key)
    - `source_post_id`: `VARCHAR(26)` (Foreign Key -> `Posts.Id`, NOT NULL)
    - `extraction_type`: `VARCHAR(20)` (Check: `decision`, `action_item`, `topic`)
    - `content`: `TEXT` (The actual extracted text)
    - `assignee_id`: `VARCHAR(26)` (Foreign Key -> `Users.Id`, NULLable)
    - `extracted_at`: `TIMESTAMPTZ` (Default: `now()`)
- **Indexes**:
    - `idx_extractions_type`: B-Tree on `extraction_type`
    - `idx_extractions_source`: B-Tree on `source_post_id`

### 2.3 Table: `ai_thread_summaries`
Maintains the "Organizational Memory" of specific conversation threads.
- **Columns**:
    - `id`: `UUID` (Primary Key)
    - `root_post_id`: `VARCHAR(26)` (Foreign Key -> `Posts.Id`, Unique, NOT NULL)
    - `summary_text`: `TEXT` (NOT NULL)
    - `key_points`: `JSONB` (Array of bullet points)
    - `updated_at`: `BIGINT` (Mattermost standard epoch)

### 2.4 Migration SQL
Following the pattern in `files/server/channels/store/sqlstore/autotranslation_store.go`, we use standard SQL with `pgvector` support.

```sql
-- Enable pgvector extension as referenced in files/server/docker-compose.pgvector.yml
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS ai_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id VARCHAR(26) NOT NULL REFERENCES Posts(Id) ON DELETE CASCADE,
    embedding vector(1536) NOT NULL,
    content_snapshot TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_embeddings_vector ON ai_embeddings USING hnsw (embedding vector_cosine_ops);

CREATE TABLE IF NOT EXISTS ai_extractions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_post_id VARCHAR(26) NOT NULL REFERENCES Posts(Id) ON DELETE CASCADE,
    extraction_type VARCHAR(20) CHECK (extraction_type IN ('decision', 'action_item', 'topic')),
    content TEXT NOT NULL,
    assignee_id VARCHAR(26) REFERENCES Users(Id),
    extracted_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_thread_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    root_post_id VARCHAR(26) UNIQUE NOT NULL REFERENCES Posts(Id) ON DELETE CASCADE,
    summary_text TEXT NOT NULL,
    key_points JSONB,
    updated_at BIGINT
);
```

---

## 3. API Endpoints

### 3.1 Query Knowledge Base (RAG)
- **Endpoint**: `POST /api/v4/ai/query`
- **Request Schema**:
```json
{
  "channel_id": "string",
  "query": "string",
  "include_summaries": "boolean"
}
```
- **Response Schema**:
```json
{
  "answer": "string",
  "citations": [
    { "post_id": "string", "content": "string", "confidence": 0.98 }
  ]
}
```

### 3.2 Get Thread Recap
- **Endpoint**: `GET /api/v4/posts/{post_id}/recap`
- **Response Schema**:
```json
{
  "root_post_id": "string",
  "summary": "string",
  "decisions": ["string"],
  "action_items": [{"task": "string", "assignee": "string"}]
}
```

---

## 4. Verification Checklist & Test Cases

### 4.1 Acceptance Criteria
1. [ ] **Vector Search**: Queries return relevant messages based on cosine similarity via `idx_ai_embeddings_vector`.
2. [ ] **Permission Enforcement**: Queries to the `ai_embeddings` table must be joined with `ChannelMembers` to ensure users only retrieve data they have access to (as per "Respect Mattermost permissions" constraint).
3. [ ] **Soft-Delete Handling**: If a Mattermost `Post` is soft-deleted (`DeleteAt > 0`), the corresponding `ai_embeddings` and `ai_extractions` must be excluded from RAG results.
4. [ ] **Incremental Sync**: The event listener (referenced in project overview) must trigger an `upsert` in `ai_embeddings` for every new `Post` event.

### 4.2 Test Cases
| Test ID | Scenario | Expected Outcome |
| :--- | :--- | :--- |
| TC-01 | User asks "Why was X chosen?" | System performs vector search, retrieves decision extraction from `ai_extractions`, and cites the specific `post_id`. |
| TC-02 | Post is deleted in Mattermost | `ON DELETE CASCADE` or background job removes vector embedding to prevent "ghost" citations. |
| TC-03 | Unauthorized user queries AI | The query returns zero results because the join with `ChannelMembers` (where `UserId = current_user`) fails. |
| TC-04 | LLM extracts action item | A row is created in `ai_extractions` with `extraction_type = 'action_item'` and linked to a `source_post_id`. |

---

## 5. Dependencies
1. **Infrastructure**: PostgreSQL instance must have the `pgvector` extension installed (`files/server/docker-compose.pgvector.yml`).
2. **Upstream**: Mattermost `Posts` and `Channels` tables must exist (Core Mattermost Schema).
3. **Downstream**: LLM Worker service must be capable of generating 1536-dimensional vectors.

---

## 6. Sources
- `files/server/docker-compose.pgvector.yml` — Confirms the target environment supports vector extensions.
- `api/v4/source/posts.yaml` — Defines the source structure for messages and threads.
- `files/server/channels/store/sqlstore/autotranslation_store.go` — Establishes the pattern for SQL persistence and "Upsert" logic.
- `files/server/channels/store/sqlstore/integrity.go` — Provides the pattern for parent-child integrity checks.
- **Data Models: Mattermost Mattermost** — Analysis document identifying Users, Teams, Channels, and Posts as core entities.
- **Data Models: Data Access Layer** — Analysis document describing the Repository pattern and SQL Store implementation.
- **Use Cases: Enterprise Features** — Details regarding message revisions and compliance exports (relevant for citation logic).