# Database Specification: AI-Powered Knowledge Base for Mattermost

This specification outlines the database schema changes required to transform Mattermost conversations into a structured, queryable knowledge base. It integrates with the existing Mattermost Data Access Layer (DAL) and leverages `pgvector` for semantic search.

## 1. Target Architecture & Context
The system extends the Mattermost `sqlstore` using the **Repository pattern** and **Squirrel** query builder as identified in `files/server/channels/store/sqlstore/webhook_store.go`. It respects the existing multi-layered caching strategy documented in **Data Models: Local Cache Layer**.

### Entity Relationship Diagram
```mermaid
erDiagram
    POSTS ||--o| AI_POST_EMBEDDINGS : "has embedding"
    POSTS ||--o| AI_EXTRACTED_ENTITIES : "source of"
    CHANNELS ||--o| AI_CHANNEL_SUMMARIES : "summarized in"
    THREADS ||--o| AI_THREAD_SUMMARIES : "summarized in"
    
    AI_EXTRACTED_ENTITIES }|--|| POSTS : "cites"
    AI_THREAD_SUMMARIES }|--|| POSTS : "cites"

    POSTS {
        string Id PK
        string ChannelId FK
        bigint CreateAt
        string Message
    }

    AI_POST_EMBEDDINGS {
        string PostId PK, FK
        vector Embedding "768/1536 dims"
        bigint LastProcessedAt
    }

    AI_EXTRACTED_ENTITIES {
        string Id PK
        string PostId FK
        string EntityType "decision/action_item/topic"
        string Content
        jsonb Metadata
        bigint CreateAt
    }

    AI_THREAD_SUMMARIES {
        string PostId PK "Root Post ID"
        string Summary
        jsonb KeyTakeaways
        bigint LastActivityAt
    }
```

---

## 2. Schema Changes

### 2.1 Table: `AiPostEmbeddings`
Stores vector representations of messages for RAG retrieval.
- **Columns**:
    - `PostId`: `VARCHAR(26)` | PRIMARY KEY | FK `Posts(Id)` ON DELETE CASCADE.
    - `Embedding`: `VECTOR(768)` | NOT NULL (Dimension size depends on model, e.g., 768 for Titan/Mistral).
    - `ModelName`: `VARCHAR(64)` | NOT NULL | Default 'text-embedding-3-small'.
    - `CreateAt`: `BIGINT` | NOT NULL.
- **Indexes**:
    - `idx_ai_post_embeddings_vector`: `HNSW` on `Embedding` (cosine similarity).
- **Source Reference**: Utilizes `pgvector` as enabled in `files/server/docker-compose.pgvector.yml`.

### 2.2 Table: `AiExtractedEntities`
Stores structured data like decisions and action items extracted by LLMs.
- **Columns**:
    - `Id`: `VARCHAR(26)` | PRIMARY KEY.
    - `PostId`: `VARCHAR(26)` | FK `Posts(Id)` ON DELETE CASCADE.
    - `ChannelId`: `VARCHAR(26)` | FK `Channels(Id)` (For permission filtering).
    - `EntityType`: `VARCHAR(32)` | 'decision', 'action_item', 'topic'.
    - `Content`: `TEXT` | NOT NULL.
    - `Metadata`: `JSONB` | Stores entity-specific data (e.g., assignee for action items).
    - `DeleteAt`: `BIGINT` | Default 0 (Follows soft-delete pattern in `webhook_store.go`).
- **Indexes**:
    - `idx_ai_entities_channel_type`: `(ChannelId, EntityType)` for fast filtering.

### 2.3 Table: `AiThreadSummaries`
Stores rolling summaries of conversation threads.
- **Columns**:
    - `PostId`: `VARCHAR(26)` | PRIMARY KEY (Thread Root ID).
    - `Summary`: `TEXT` | NOT NULL.
    - `KeyTakeaways`: `JSONB` | Array of strings.
    - `LastActivityAt`: `BIGINT` | To trigger re-summarization.
- **Source Reference**: Aligns with `api/v4/source/posts.yaml` thread structures.

### 2.4 Table: `AiChannelSummaries`
Stores daily/weekly rolling summaries.
- **Columns**:
    - `ChannelId`: `VARCHAR(26)` | FK `Channels(Id)`.
    - `SummaryType`: `VARCHAR(16)` | 'daily', 'weekly'.
    - `Summary`: `TEXT`.
    - `WindowStart`: `BIGINT`.
    - `WindowEnd`: `BIGINT`.
- **Constraints**: UNIQUE(`ChannelId`, `SummaryType`, `WindowStart`).

---

## 3. Migration SQL (PostgreSQL)

```sql
-- Up Migration
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS AiPostEmbeddings (
    PostId VARCHAR(26) PRIMARY KEY REFERENCES Posts(Id) ON DELETE CASCADE,
    Embedding vector(768) NOT NULL,
    ModelName VARCHAR(64) NOT NULL,
    CreateAt BIGINT NOT NULL
);

CREATE INDEX ON AiPostEmbeddings USING hnsw (Embedding vector_cosine_ops);

CREATE TABLE IF NOT EXISTS AiExtractedEntities (
    Id VARCHAR(26) PRIMARY KEY,
    PostId VARCHAR(26) REFERENCES Posts(Id) ON DELETE CASCADE,
    ChannelId VARCHAR(26) REFERENCES Channels(Id) ON DELETE CASCADE,
    EntityType VARCHAR(32) NOT NULL,
    Content TEXT NOT NULL,
    Metadata JSONB,
    CreateAt BIGINT NOT NULL,
    DeleteAt BIGINT DEFAULT 0
);

CREATE INDEX idx_ai_entities_channel_type ON AiExtractedEntities (ChannelId, EntityType) WHERE DeleteAt = 0;

CREATE TABLE IF NOT EXISTS AiThreadSummaries (
    PostId VARCHAR(26) PRIMARY KEY REFERENCES Posts(Id) ON DELETE CASCADE,
    Summary TEXT NOT NULL,
    KeyTakeaways JSONB,
    LastActivityAt BIGINT NOT NULL
);

-- Down Migration
DROP TABLE IF EXISTS AiThreadSummaries;
DROP TABLE IF EXISTS AiExtractedEntities;
DROP TABLE IF EXISTS AiPostEmbeddings;
```

---

## 4. API Endpoints

### 4.1 Ask Workspace (RAG Query)
- **Endpoint**: `POST /api/v4/ai/ask`
- **Request Schema**:
```json
{
  "prompt": "Why was the Kubernetes migration delayed?",
  "team_id": "string",
  "include_channels": ["string"]
}
```
- **Response Schema**:
```json
{
  "answer": "The migration was delayed due to Helm chart incompatibilities...",
  "citations": [
    {
      "post_id": "post_abc123",
      "message": "We found a bug in the Helm template...",
      "user_id": "user_xyz"
    }
  ]
}
```

---

## 5. Verification Checklist

### Acceptance Criteria
- [ ] **Vector Search Accuracy**: Querying `AiPostEmbeddings` via cosine similarity returns relevant `PostId`s with a score > 0.8 for semantically similar text.
- [ ] **Permission Enforcement**: Queries to `AiExtractedEntities` must join with `ChannelMembers` to ensure the requesting `UserId` has access to the `ChannelId` of the source post (as documented in **Data Models: Mattermost Mattermost**).
- [ ] **Idempotency**: The incremental processing pipeline updates existing `AiThreadSummaries` if `LastActivityAt` changes, rather than creating duplicates.
- [ ] **Soft Delete**: Entities with `DeleteAt > 0` are excluded from AI search results, matching the logic in `files/server/channels/store/sqlstore/webhook_store.go`.

### Test Cases
| Scenario | Input | Expected Outcome |
| :--- | :--- | :--- |
| **Search Access** | User A queries AI for data in Channel B (Private). User A is NOT a member. | 0 results returned; SQL query filters by `ChannelMembers`. |
| **Soft Delete** | A post with an embedding is deleted in Mattermost. | `AiPostEmbeddings` entry is removed via `ON DELETE CASCADE`. |
| **Incremental Sync** | 100 new posts are added to a channel. | `AiPostEmbeddings` table grows by 100 rows; `AiProcessingLog` marks batch as complete. |

---

## 6. Implementation Dependencies
1. **Pre-requisite**: `pgvector` extension must be installed on the Postgres instance (see `files/server/docker-compose.pgvector.yml`).
2. **Pre-requisite**: Access to LLM Provider (OpenAI/Anthropic) as defined in the **Technology Stack**.
3. **Post-requisite**: Update `sqlstore` interfaces to include `GetAiEmbeddings` and `SaveAiEntity` methods, following the pattern in `files/server/channels/store/sqlstore/autotranslation_store.go`.

---

## 7. Sources
- `files/server/docker-compose.pgvector.yml` — Confirms support for vector database extensions.
- `files/server/channels/store/sqlstore/webhook_store.go` — Source for soft-delete patterns (`DeleteAt`) and Squirrel query builder usage.
- `files/server/channels/store/sqlstore/autotranslation_store.go` — Reference for the Master/Replica read-write separation and JSON storage patterns.
- `api/v4/source/posts.yaml` — Source for post and thread entity structures.
- `files/server/channels/jobs/jobs_watcher.go` — Reference for the event-driven background processing architecture.
- **Data Models: Data Access Layer** — Analysis document describing the Repository pattern and decorator layers used in Mattermost.
- **Data Models: Mattermost Mattermost** — Analysis document detailing the relationships between Users, Channels, and Posts.