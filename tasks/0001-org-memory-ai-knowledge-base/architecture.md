# Architecture

## Overview

The Organizational Memory plugin is a self-contained Mattermost plugin living entirely within `server/plugins/org-memory/`. It has two build artifacts: a Go server binary (handling hooks, API, background processing, and database operations) and a React/TypeScript webapp bundle (providing the RHS panel and UI components). The plugin communicates with the Mattermost server via the standard plugin RPC bridge and accesses the same PostgreSQL database (with pgvector extension) via the plugin store service.

## Components Affected

### 1. Plugin Server Core

The main plugin struct embeds `plugin.MattermostPlugin` and initializes all subsystems during activation. On activation, it creates a `pluginapi.Client` for organized API access, obtains a database handle via the store service, runs idempotent schema migrations, starts all background schedulers, and registers the `/ask` slash command. On deactivation, it shuts down all schedulers gracefully and releases database connections.

Configuration changes (Gemini API key, model names, debounce seconds, etc.) are handled by reloading the plugin configuration struct and propagating updated values to the Gemini client and scheduler components without requiring a full restart.

### 2. Event Ingestion Layer

The plugin implements message lifecycle hooks to capture real-time activity:

- **Post created**: When a message is posted, the plugin checks whether to skip it (bot posts, disabled teams), then writes a pending processing entry to the processing log table. It also triggers the thread debounce mechanism — scheduling a one-time job for the thread's root ID to fire after the configured inactivity period. If a debounce job already exists for that thread, it cancels the old one and schedules a new one with a fresh future time.
- **Post updated**: When a message is edited, the plugin marks any existing embeddings and extractions for that post as needing reprocessing by writing new pending entries to the processing log.
- **Post deleted**: When a message is deleted, the plugin removes all associated embeddings, extractions, and entity mentions. Database-level cascade deletion handles most cleanup, but the hook also cancels any pending processing jobs for that post.
- **File uploaded**: When a file is attached to a post, the plugin retrieves the file metadata and, if text content is available from Mattermost's built-in extraction, includes it as additional content for the post's embedding. If extraction content is not available, the plugin fetches the raw file bytes and performs its own text extraction for supported formats.
- **User deactivated**: When a user is deactivated, no knowledge base content is removed (the knowledge belongs to the conversation, not the individual), but any active multi-turn conversation sessions for that user are cleaned up from the KV store.

### 3. Background Processing Workers

Three distinct background processing patterns run concurrently, all coordinated via the cluster scheduling package to ensure only one cluster node executes a given task:

**Embedding/Extraction Worker** — A recurring job that polls the processing log table every second for items with "pending" status. For each item, it acquires a distributed mutex keyed to the post ID, updates the status to "processing", performs the work (embedding generation, knowledge extraction, or summarization depending on job type), stores results in the appropriate tables, and updates the status to "complete". On failure, it records the error message, increments a retry counter, and returns the item to "pending" status. After three consecutive failures on the same item, it marks it as "error" permanently.

**Thread Debounce Handler** — Uses the one-time job scheduler. When a debounce job fires (meaning a thread has been inactive for the configured period), the handler fetches all posts in the thread, assembles them into a coherent conversation, sends the conversation to Gemini for summarization and knowledge extraction, stores the thread summary, and creates processing log entries for individual post embeddings that haven't been processed yet. The singleton scheduler callback dispatches to different handlers based on a key prefix convention — debounce jobs use a "debounce:" prefix, while backfill jobs use a "backfill:" prefix.

**Summary Generation Worker** — A recurring job using rounded-interval scheduling to generate daily and weekly channel summaries. It runs at the configured hour (default: 8 AM) and processes channels that have had activity since the last summary window. For each channel, it gathers thread summaries and extractions from the window period, sends them to Gemini for synthesis into a channel-level summary, and stores the result. Weekly summaries aggregate from daily summaries rather than raw posts.

### 4. Gemini Integration Layer

A single component manages all communication with the Google Gemini API via the native Go SDK. It provides three operations:

- **Generate embeddings**: Accepts text content, calls gemini-embedding-001 at 768 dimensions, L2-normalizes the resulting vector, and returns it. Handles chunking coordination — if input exceeds ~500 tokens, the caller splits it into chunks first and calls embedding generation per chunk.
- **Extract knowledge**: Accepts conversation text, calls Gemini 2.5 Flash with a structured extraction prompt, and parses the response into typed extractions (decisions, action items, topics) with metadata (assignee, confidence level).
- **Synthesize answer (RAG)**: Accepts a user query plus retrieved context passages, calls Gemini 2.5 Flash with a RAG synthesis prompt that instructs the model to answer using only the provided context and cite sources, and returns the synthesized answer with citation references.

This layer implements resilience patterns: exponential backoff on HTTP 429 (rate limit) responses starting at 1 second and doubling up to 60 seconds, a circuit breaker that opens after 5 consecutive failures and stays open for 30 seconds before allowing a test request, and request timeout enforcement. Rate limit state is tracked in the KV store so all cluster nodes share awareness.

### 5. Chunking Engine

A text processing component that splits long content into embeddable chunks using semantic boundaries:

1. Split the input text by paragraph breaks (double newlines)
2. If any single paragraph exceeds the target chunk size (~500 tokens), further split it at sentence boundaries (period followed by whitespace)
3. Merge consecutive small segments until they approach the target size, keeping semantic units together
4. Add overlap between adjacent chunks — the last ~10% of tokens from the previous chunk are prepended to the next chunk to preserve cross-boundary context
5. Cap at the configured maximum chunks per post (default 32); if content produces more chunks, truncate with a warning log

Each chunk is tracked with a sequential index so that citation reconstruction can map from a matched chunk back to its approximate position in the original content.

### 6. Knowledge Store (Database Layer)

The database layer manages seven tables through a store interface that abstracts all SQL operations:

**ai_embeddings** — Stores vector embeddings per post chunk. Each row holds a 768-dimensional vector (L2-normalized), the original text snapshot for citation display, the source type (post, file, or summary), the chunk index for ordering, and standard Mattermost columns (ID, PostId, ChannelId, CreateAt, DeleteAt). An HNSW index with cosine similarity operator class supports efficient approximate nearest-neighbor search.

**ai_extractions** — Stores knowledge items extracted by Gemini. Each row represents a single decision, action item, or topic with its content text, structured metadata (assignee, status, confidence as JSON), and edit tracking (whether it has been manually modified and by whom). Supports soft delete.

**ai_thread_summaries** — Stores one summary per thread (keyed by root post ID). Includes the summary text, key takeaways as a JSON array, the model version used for generation, and the last activity timestamp to determine when a summary needs regeneration.

**ai_channel_summaries** — Stores rolling daily and weekly summaries per channel. Each row covers a specific time window (start and end timestamps) with a unique constraint preventing duplicate summaries for the same channel, type, and window.

**ai_entity_mentions** — Links extracted entity names (projects, technologies, people) to their source posts and channels. Entity names are normalized to lowercase for consistent matching. Supports cross-channel timeline queries by indexing on entity name and creation time.

**ai_processing_log** — The work queue and idempotency tracker. Each row represents a processing task (embed, extract, or summarize) for a specific post. Status transitions: pending → processing → complete (or error). A unique constraint on post ID plus job type prevents duplicate work items. Includes retry count and error message for failed items.

**ai_query_log** — Audit trail for all user queries. Records who asked, what they asked, which channels were searched, how many results were returned, and the query latency. Write-only — no updates or deletes.

Schema creation is idempotent — all tables use "create if not exists" and run during plugin activation. Future schema evolution uses conditional column additions (check column existence before altering). The pgvector extension is also created idempotently during activation.

### 7. RAG Query Engine

The query engine orchestrates the full retrieval-augmented generation pipeline:

1. **Receive query** — Accept the user's natural language question and their user ID
2. **Resolve permissions** — Fetch the user's channel memberships across all teams. Cache this list briefly (e.g., 60 seconds in the KV store) to avoid repeated lookups within a session. For workspaces with multiple teams, iterate over each team to build the complete channel list.
3. **Embed query** — Send the query text through the Gemini embedding layer to get a 768-dimensional query vector
4. **Search** — Execute a vector similarity search against ai_embeddings, filtering by the user's permitted channel IDs and excluding soft-deleted entries. Return the top N most similar results (default 10).
5. **Enrich** — For each result, fetch the original post content and thread context to provide the LLM with fuller context. Include the content snapshot from the embedding for citation accuracy.
6. **Synthesize** — Send the query plus retrieved passages to Gemini for answer synthesis. The prompt instructs the model to: answer only from provided context, cite sources by reference number, and explicitly state when it cannot find relevant information.
7. **Format response** — Parse the synthesized answer, map citation references to actual post permalinks, and return the formatted response with clickable citation links.

For follow-up queries (multi-turn), the engine loads the previous conversation history from the KV store (keyed by user ID + session identifier), appends it to the context, and includes it in the synthesis prompt so Gemini can reference prior exchanges. Sessions expire after a configurable TTL (default 30 minutes of inactivity).

### 8. HTTP API Router

The plugin's ServeHTTP handler routes incoming requests under `/plugins/org-memory/api/v1/`. All endpoints require a valid Mattermost session (extracted from the request headers). The router dispatches to handlers for:

- **Query endpoints** — POST for new queries and follow-up queries. Validates input, calls the RAG engine, logs the query to the audit table, and returns the response.
- **Summary endpoints** — GET for thread summaries (by root post ID) and channel summaries (by channel ID and type). Checks that the requesting user has access to the channel before returning data.
- **Entity endpoints** — GET for entity timelines by name. Returns a chronological list of mentions across channels the user can access.
- **Extraction endpoints** — GET to list extractions with filtering by channel and type. PUT to edit an extraction's content, which marks it as edited, updates the editor user ID, and triggers re-embedding of the modified content.
- **Admin endpoints** — POST to trigger historical backfill (restricted to system admins). GET for pipeline status including processing queue depth, error counts, and worker health.
- **Webhook endpoints** — CRUD operations for outbound webhook configurations (restricted to system admins). Configurations are stored in and retrieved from the KV store.

### 9. Slash Command Handler

The `/ask` command handler receives the command text, strips the trigger word, and passes the remainder as a query to the RAG engine using the invoking user's permissions. Results are returned as an ephemeral post (visible only to the invoker) in the current channel. The response includes the synthesized answer with citation links formatted as Mattermost markdown.

### 10. Outbound Webhook Dispatcher

When the extraction worker produces new decisions or action items, the webhook dispatcher checks whether any webhook configurations exist for the source channel. For each matching webhook, it formats the extraction data according to a standard payload format and sends an HTTP POST to the configured URL. Failed deliveries are retried up to 3 times with exponential backoff. Webhook configurations include: target URL, which extraction types to send (decisions, action items, or both), and an optional secret for HMAC signature verification.

### 11. Webapp Plugin Bundle

The webapp plugin registers with Mattermost during initialization and provides:

**App Bar Icon** — Registers an icon in the Mattermost app bar that toggles the RHS panel open/closed. Uses `registerAppBarComponent` with an `rhsComponent` to link the icon directly to the RHS.

**RHS Panel ("Ask your workspace")** — Registered via `registerRightHandSidebarComponent`. The panel contains:
- A text input field for entering natural language queries
- A response display area that renders Gemini's synthesized answers as markdown
- Citation links rendered as clickable elements that navigate to the original post when clicked
- A follow-up input that appears after the initial response, allowing multi-turn conversation
- A loading indicator shown while waiting for the backend response

**WebSocket Event Handler** — Listens for custom plugin events (prefixed with `custom_org-memory_`) to receive real-time updates when processing completes for posts visible to the user. This allows the UI to show "summary available" indicators without polling.

**Redux Reducer** — Manages local state for the plugin: current query, response history, loading state, and session identifier for multi-turn context.

**API Client** — A thin wrapper around `fetch` calls to the plugin's backend endpoints at `/plugins/org-memory/api/v1/*`. Handles authentication via the existing Mattermost session cookie/token.

### 12. Metrics and Observability

The plugin implements `ServeMetrics` to expose Prometheus-compatible metrics:

- Processing pipeline: items processed per second, queue depth, error rate, processing latency by job type
- Gemini API: request count, latency histogram, error rate, rate limit hits, circuit breaker state
- RAG queries: query count, latency histogram, result count distribution, cache hit rate for permission lookups
- Embedding operations: embeddings generated per second, chunking distribution (how many chunks per post)

### 13. Data Retention Integration

The plugin implements the `RunDataRetention` hook to participate in Mattermost's data retention sweeps. When called, it deletes knowledge base entries (embeddings, extractions, entity mentions, summaries) whose source posts fall within the retention window. Processing is batched to avoid blocking the retention pipeline — each invocation processes up to the provided batch size and returns the count of deleted rows, allowing Mattermost to call it repeatedly until all aged-out data is cleaned.

## New Entities

### Database Tables (7 total)

1. **ai_embeddings** — One row per chunk per post. Holds the vector embedding (768-dim), content snapshot, source type, chunk index. Indexed for vector similarity search (HNSW cosine) and by channel ID for permission filtering.

2. **ai_extractions** — One row per extracted knowledge item (decision, action item, or topic). Holds content, type, structured metadata, edit tracking. Indexed by channel and type for filtered listing.

3. **ai_thread_summaries** — One row per thread (keyed by root post ID). Holds summary text, key takeaways, model version, activity timestamps.

4. **ai_channel_summaries** — One row per summary window per channel. Holds summary text, window boundaries, type (daily/weekly). Uniquely constrained by channel + type + window start.

5. **ai_entity_mentions** — One row per entity mention in a post. Holds normalized entity name, type, linked extraction. Indexed by entity name + time for timeline queries.

6. **ai_processing_log** — One row per processing task. Holds job type, status, schedule time, retry count, error message. Indexed by status + schedule time for worker polling and by post + type for idempotency.

7. **ai_query_log** — One row per user query. Holds user, query text, channels searched, result count, latency. Write-only audit trail.

### KV Store Entries

- **Multi-turn conversation sessions** — Keyed by user ID + session ID. Stores recent query/response pairs for follow-up context. TTL of 30 minutes.
- **Webhook configurations** — Keyed by `webhook:{channel_id}:{webhook_id}`. Stores target URL, extraction type filter, secret.
- **Permission cache** — Keyed by user ID. Stores the user's channel membership list with short TTL (~60 seconds) to reduce RPC overhead during RAG queries.
- **Circuit breaker state** — Keyed by a fixed key. Stores failure count, last failure time, and breaker state (closed/open/half-open) for cluster-wide Gemini API resilience.

### API Endpoints

All under `/plugins/org-memory/api/v1/`:

- `POST /query` — Submit a RAG query. Accepts query text, returns synthesized answer with citations.
- `POST /query/followup` — Submit a follow-up query with session context. Accepts query text and session ID.
- `GET /threads/{root_id}/summary` — Retrieve thread summary and extractions for a given thread.
- `GET /channels/{channel_id}/summary` — Retrieve daily or weekly channel summary (type specified via query parameter).
- `GET /entities/{name}/timeline` — Retrieve cross-channel entity timeline.
- `GET /extractions` — List extractions filtered by channel ID and/or extraction type.
- `PUT /extractions/{id}` — Edit an extraction's content (triggers re-embedding).
- `POST /admin/backfill` — Trigger historical data backfill (system admin only).
- `GET /admin/status` — Pipeline health status and metrics.
- `POST /webhooks` — Create outbound webhook configuration (system admin only).
- `GET /webhooks` — List webhook configurations (system admin only).
- `DELETE /webhooks/{id}` — Remove webhook configuration (system admin only).

### Slash Command

- `/ask <question>` — Registered during plugin activation. Returns ephemeral post with RAG results.

## Integration Points

### Plugin ↔ Mattermost Server

- **Hooks**: The plugin receives real-time events via `MessageHasBeenPosted`, `MessageHasBeenUpdated`, `MessageHasBeenDeleted`, `FileWillBeUploaded`, `UserHasBeenDeactivated`, and `RunDataRetention`. These hooks are the sole entry points for event-driven processing.
- **Plugin API (RPC)**: The plugin calls `GetPost`, `GetPostThread`, `GetPostsSince`, `GetChannelMember`, `GetChannelMembersForUser`, `HasPermissionToChannel`, `GetUser`, `CreatePost`, `SendEphemeralPost`, `RegisterCommand`, `GetFileInfo`, `GetFile`, and `GetConfig` across the RPC bridge. These calls are performance-sensitive — the plugin should batch where possible and cache permission lookups.
- **Database**: The plugin obtains a raw database connection via the plugin store service and executes SQL directly against the same PostgreSQL instance that Mattermost uses. The plugin's tables coexist alongside Mattermost core tables with foreign key relationships (ON DELETE CASCADE) to Posts, Channels, and Users.
- **KV Store**: The plugin uses the KV store for lightweight state: conversation sessions, webhook configs, permission caches, circuit breaker state. The KV store is automatically namespaced per plugin and supports TTL expiration.

### Plugin ↔ Google Gemini API

- **Outbound HTTPS**: All LLM and embedding calls are outbound HTTPS requests to Google's Gemini API endpoints via the `google.golang.org/genai` Go SDK. The API key is stored in the plugin configuration (marked as secret in the manifest).
- **Rate limiting**: Gemini imposes per-minute token and request limits. The plugin tracks rate limit state in KV store and implements cluster-wide throttling so all nodes collectively stay within limits.

### Plugin ↔ External Webhooks

- **Outbound HTTP POST**: When new decisions or action items are extracted and matching webhook configurations exist, the plugin sends HTTP POST requests to the configured URLs. Payloads include the extraction content, source channel, source post permalink, and extraction type. An optional HMAC signature header allows receivers to verify authenticity.

### Webapp ↔ Plugin Server

- **HTTP API**: The webapp makes fetch requests to `/plugins/org-memory/api/v1/*` endpoints. Authentication is handled by the existing Mattermost session (cookie or token header) — the plugin extracts the user ID from the Mattermost-User-Id request header set by the server.
- **WebSocket**: The plugin publishes custom WebSocket events via `PublishPluginClusterEvent` when processing completes. The webapp listens for these events via `registerWebSocketEventHandler` to update the UI in real time (e.g., showing that a thread summary is now available).

### Database ↔ pgvector Extension

- **Extension dependency**: The plugin requires the pgvector extension to be installed in PostgreSQL. It attempts to create it idempotently during activation. If creation fails (insufficient privileges), activation fails with a descriptive error message guiding the admin to install the extension manually.
- **Vector operations**: The plugin uses pgvector's vector type for the embedding column, the `<=>` operator for cosine distance in queries, and HNSW indexing for approximate nearest-neighbor search. All vector operations go through standard SQL via the database connection.

## Failure Modes

### Gemini API Unavailable

If the Gemini API is unreachable or returns errors, the circuit breaker opens after 5 consecutive failures. While open, all processing items remain in "pending" status in the processing log, and RAG queries return a user-friendly error message ("Knowledge base is temporarily unavailable, please try again later"). The circuit breaker transitions to half-open after 30 seconds, allowing a single test request. If the test succeeds, the breaker closes and normal processing resumes. All pending items are picked up automatically by the worker on its next poll cycle.

### Gemini Rate Limit Exceeded

When the Gemini API returns HTTP 429 (rate limit), the plugin applies exponential backoff starting at 1 second, doubling up to 60 seconds. The current backoff state is stored in the KV store so all cluster nodes respect the same cooldown. During backoff, the worker skips Gemini-dependent tasks but continues polling the processing log. Items that couldn't be processed remain pending and are retried after the backoff period.

### pgvector Extension Missing

If the pgvector extension cannot be created during plugin activation (e.g., the database user lacks privileges or the PostgreSQL instance doesn't have pgvector installed), the plugin fails to activate with a clear error log message. The admin must install the pgvector extension manually before retrying activation.

### Database Connection Failure

If the database connection is lost, all SQL operations fail. The plugin store service manages connection pooling and reconnection. Plugin API calls that depend on the database (hooks, API endpoints, workers) will return errors until the connection is restored. The processing log pattern ensures no data loss — items in "processing" status when the connection dropped will be picked up again because the distributed mutex TTL will expire (15 seconds), and the worker will re-poll pending items.

### Processing Worker Stalls

If a worker crashes or is terminated while processing an item (status = "processing"), the distributed mutex TTL (15 seconds) ensures the lock is eventually released. On the next poll cycle, any other cluster node's worker can pick up items that have been stuck in "processing" for longer than the expected processing time. A "stale processing" detection mechanism identifies items in "processing" status for more than 5 minutes and returns them to "pending".

### Post Deleted During Processing

If a post is deleted while its processing is in progress, the cascade deletion removes related database rows. The worker may encounter "not found" errors when trying to store results. These are handled gracefully — the worker marks the processing log entry as "complete" (nothing to do) and moves on.

### Large Thread Processing (Token Limits)

Gemini 2.5 Flash supports up to 1M tokens of context, but extremely large threads (hundreds of messages) could approach practical limits and cause slow processing. For threads exceeding a configured message count threshold, the system uses a map-reduce approach: it summarizes subsets of messages first, then synthesizes the sub-summaries into a final thread summary. This bounds both token usage and latency.

### Permission Check Overhead

For users who are members of hundreds of channels, building the permission filter for RAG queries requires multiple paginated API calls across multiple teams. The permission cache (60-second TTL in KV store) mitigates this for follow-up queries within a session. If the cache is empty (first query), the initial query may have higher latency. The cache is invalidated implicitly by TTL expiry rather than by channel membership change events.

### KV Store Size Overflow (Multi-turn Sessions)

Multi-turn conversation history grows with each exchange. If a conversation approaches the KV store value size limit (~256KB), the plugin truncates older exchanges from the history, keeping only the most recent N exchanges. This prevents KV store write failures while preserving enough context for coherent follow-up answers.

### Historical Backfill Overload

A backfill of a large workspace (millions of posts) could overwhelm the Gemini API quota and cause processing to take days. The backfill system processes in configurable batches (default 100 posts), writes progress to the processing log for resumability, and applies a configurable rate limit on Gemini calls during backfill that is lower than real-time processing limits. Admins can monitor progress via the status endpoint and stop/resume backfill by canceling the scheduled job.

### Concurrent Schema Migration

In a multi-node deployment, multiple plugin instances may attempt to run schema migrations simultaneously during activation. All migration statements are idempotent ("create if not exists", "add column if not exists") so concurrent execution is safe — the first instance creates the schema, and subsequent instances' migrations are no-ops.

### Webhook Delivery Failure

If an outbound webhook target is unreachable, the dispatcher retries up to 3 times with exponential backoff (1s, 2s, 4s). After all retries fail, the delivery is logged as failed and discarded — no persistent retry queue. Repeatedly failing webhooks are logged as warnings but do not block the processing pipeline. Admins can review failed deliveries via the pipeline status endpoint.
