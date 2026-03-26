# Testing Plan

## Unit Tests

### Plugin Lifecycle

- [ ] Plugin activates successfully when configuration is valid and pgvector extension is available
- [ ] Plugin activation fails with a descriptive error when the pgvector extension cannot be created
- [ ] Plugin activation fails with a descriptive error when the Gemini API key is missing or empty
- [ ] Plugin deactivation shuts down all background schedulers and releases database connections without errors
- [ ] Configuration changes are picked up without restarting the plugin — updated Gemini model name and debounce seconds take effect on the next processing cycle

### Event Ingestion

- [ ] When a non-bot user posts a message in an enabled team, a "pending" entry is created in the processing log
- [ ] When a bot posts a message and SkipBotPosts is true, no processing log entry is created
- [ ] When a message is posted in a team that is not in the EnableForTeams list, no processing log entry is created
- [ ] When EnableForTeams is empty, messages from all teams are processed
- [ ] When a message is posted in a thread, a debounce job is scheduled for the thread's root ID at now + ThreadDebounceSeconds
- [ ] When a second message is posted in the same thread before the debounce fires, the old debounce job is canceled and a new one is scheduled with a fresh future time
- [ ] When a message is edited, new "pending" processing log entries are created for re-embedding and re-extraction
- [ ] When a message is deleted, all associated embeddings, extractions, and entity mentions are removed from the database
- [ ] When a message is deleted, any pending debounce job for its thread is canceled
- [ ] When a user is deactivated, their multi-turn conversation sessions are removed from the KV store
- [ ] When a user is deactivated, no knowledge base content (embeddings, extractions, summaries) is deleted

### Chunking Engine

- [ ] A short message (under ~500 tokens) produces a single chunk with chunk index 0
- [ ] A message with multiple paragraphs separated by double newlines is split at paragraph boundaries
- [ ] A single long paragraph exceeding ~500 tokens is split at sentence boundaries
- [ ] Consecutive small paragraphs are merged into a single chunk until approaching the target size
- [ ] Adjacent chunks have approximately 10% overlap — the end of one chunk appears at the start of the next
- [ ] A message producing more than MaxChunksPerPost chunks is truncated to the maximum number
- [ ] An empty or whitespace-only message produces zero chunks
- [ ] Chunk indices are sequential starting from 0

### Gemini Integration

- [ ] Embedding generation returns a 768-dimensional vector
- [ ] Embedding vectors are L2-normalized (vector magnitude equals 1.0 within floating-point tolerance)
- [ ] Knowledge extraction returns typed items: decisions, action items, and topics
- [ ] RAG synthesis returns an answer with citation references that map to provided context passages
- [ ] RAG synthesis returns an "insufficient information" response when no relevant context is provided
- [ ] When the Gemini API returns HTTP 429, the client applies exponential backoff starting at 1 second
- [ ] When the Gemini API returns 5 consecutive errors, the circuit breaker opens and subsequent calls fail immediately without making API requests
- [ ] When the circuit breaker is open, it transitions to half-open after 30 seconds
- [ ] When a half-open test request succeeds, the circuit breaker closes and normal operation resumes
- [ ] Circuit breaker state is stored in the KV store and shared across cluster nodes

### Background Processing Workers

- [ ] The embedding/extraction worker picks up items with "pending" status from the processing log
- [ ] The worker acquires a distributed mutex before processing a post and releases it after completion
- [ ] On successful processing, the worker updates the processing log status to "complete"
- [ ] On processing failure, the worker increments the retry count, records the error message, and returns the item to "pending" status
- [ ] After 3 consecutive failures on the same item, the worker marks it as "error" permanently
- [ ] Items stuck in "processing" status for more than 5 minutes are returned to "pending" (stale detection)
- [ ] Processing the same post ID + job type combination twice does not create duplicate results (idempotency)

### Thread Debounce Handler

- [ ] When a debounce job fires, all posts in the thread are fetched and sent to Gemini for summarization
- [ ] The thread summary is stored in the ai_thread_summaries table keyed by root post ID
- [ ] Key takeaways from the summary are stored as a JSON array
- [ ] Individual post embeddings that haven't been processed yet get new processing log entries created
- [ ] The singleton scheduler callback correctly dispatches debounce jobs (prefix "debounce:") vs backfill jobs (prefix "backfill:")

### Summary Generation

- [ ] The daily summary worker generates summaries only for channels with activity since the last summary window
- [ ] The weekly summary worker aggregates from daily summaries rather than raw posts
- [ ] Duplicate summaries for the same channel, type, and window are prevented by the unique constraint
- [ ] Channels with no activity since the last window are skipped

### Knowledge Store

- [ ] All table creation statements are idempotent — running them twice produces no errors
- [ ] IDs generated for new rows are 26-character alphanumeric strings consistent with Mattermost conventions
- [ ] Soft-deleted embeddings (DeleteAt > 0) are excluded from vector similarity searches
- [ ] Soft-deleted extractions (DeleteAt > 0) are excluded from extraction listings
- [ ] Deleting a post in the Posts table cascades to delete related rows in ai_embeddings, ai_extractions, and ai_entity_mentions
- [ ] Entity names are normalized to lowercase on storage for consistent matching
- [ ] The processing log prevents duplicate entries for the same post ID + job type combination
- [ ] Timestamps are stored as BIGINT Unix milliseconds

### RAG Query Engine

- [ ] A query returns results only from channels where the requesting user is a member
- [ ] A query returns no results from channels where the user is not a member, even if relevant embeddings exist
- [ ] Permission lookups are cached in the KV store — a second query within 60 seconds does not re-fetch channel memberships
- [ ] The permission cache is built correctly for users belonging to multiple teams
- [ ] Citation references in the synthesized answer map to valid post permalinks
- [ ] The query log records the user ID, query text, channels searched, result count, and latency for every query

### Multi-turn Conversation

- [ ] A follow-up query loads previous conversation history from the KV store and includes it in the Gemini context
- [ ] Conversation sessions expire from the KV store after 30 minutes of inactivity
- [ ] When conversation history approaches the KV store size limit, older exchanges are truncated while keeping the most recent ones
- [ ] A new session ID produces an empty conversation history

### Extraction Editing

- [ ] Editing an extraction updates its content text and marks it as edited with the editor's user ID
- [ ] Editing an extraction triggers re-embedding — old embeddings for that extraction are replaced with new ones reflecting the updated content
- [ ] Editing an extraction updates the UpdateAt timestamp

### Data Retention

- [ ] The RunDataRetention hook deletes embeddings, extractions, entity mentions, and summaries whose source posts fall within the retention window
- [ ] The hook processes up to the provided batch size and returns the count of deleted rows
- [ ] The hook is called repeatedly by Mattermost until it returns 0 (all aged-out data cleaned)

### Outbound Webhooks

- [ ] When a decision is extracted and a webhook is configured for that channel with "decision" type, an HTTP POST is sent to the webhook URL
- [ ] When an action item is extracted and a webhook is configured for that channel with "action_item" type, an HTTP POST is sent to the webhook URL
- [ ] The webhook payload includes the extraction content, source channel ID, source post permalink, and extraction type
- [ ] When a webhook secret is configured, the request includes an HMAC signature header
- [ ] Failed webhook deliveries are retried up to 3 times with exponential backoff
- [ ] After 3 failed retries, the delivery is logged as failed and does not block the processing pipeline

### Webhook Configuration (KV Store)

- [ ] Creating a webhook configuration stores it in the KV store with the correct key pattern
- [ ] Listing webhooks returns all configurations for the requesting admin
- [ ] Deleting a webhook removes it from the KV store
- [ ] Non-admin users cannot create, list, or delete webhook configurations

## Integration Tests

These tests require a running PostgreSQL instance with pgvector extension.

### Schema and Database

- [ ] Plugin activation creates all 7 tables and the pgvector extension on a fresh database
- [ ] Plugin activation on a database that already has the tables succeeds without errors (idempotent)
- [ ] Inserting a 768-dimensional vector into ai_embeddings and querying it via cosine similarity returns the expected result
- [ ] HNSW index is used by the query planner for vector similarity searches (verify via EXPLAIN)
- [ ] Foreign key cascade: deleting a row from the Posts table cascades to delete all related rows in ai_embeddings, ai_extractions, ai_entity_mentions

### End-to-End Processing Pipeline

- [ ] A post is created → processing log entry appears → worker processes it → embedding and extractions are stored in the database
- [ ] A thread with multiple posts goes quiet → debounce fires → thread summary is generated and stored
- [ ] A post is edited → old embeddings are replaced → new embeddings reflect updated content
- [ ] A post is deleted → all derived data (embeddings, extractions, entity mentions) is cleaned up

### RAG Query Pipeline

- [ ] A user submits a query → query is embedded → vector search returns relevant results filtered by user's channel permissions → Gemini synthesizes an answer → response includes citation links to source posts
- [ ] A user submits a follow-up query → previous conversation history is loaded from KV store → context-aware answer is returned
- [ ] A user queries about content in a channel they don't belong to → no results from that channel appear in the response

### API Endpoints

- [ ] POST /query with a valid session and query text returns a successful response with answer and citations
- [ ] POST /query without authentication returns 401
- [ ] POST /query with empty query text returns 400
- [ ] POST /query/followup with a valid session ID returns a context-aware response
- [ ] GET /threads/{root_id}/summary returns the summary when the user has access to the channel
- [ ] GET /threads/{root_id}/summary returns 403 when the user does not have access to the channel
- [ ] GET /channels/{channel_id}/summary?type=daily returns the most recent daily summary
- [ ] GET /channels/{channel_id}/summary returns 403 when the user does not have access to the channel
- [ ] GET /entities/{name}/timeline returns mentions only from channels the user can access
- [ ] GET /extractions?channel_id=X&type=decision returns filtered results for an accessible channel
- [ ] GET /extractions returns 403 when the user does not have access to the specified channel
- [ ] PUT /extractions/{id} updates the content and triggers re-embedding
- [ ] PUT /extractions/{id} returns 404 for a non-existent extraction
- [ ] POST /admin/backfill returns 403 for non-admin users
- [ ] POST /admin/backfill starts a backfill job and returns a success status for admin users
- [ ] GET /admin/status returns processing queue depth, error counts, and worker health
- [ ] POST /webhooks creates a webhook configuration for admin users
- [ ] POST /webhooks returns 403 for non-admin users
- [ ] GET /webhooks returns all webhook configurations for admin users
- [ ] DELETE /webhooks/{id} removes the configuration and returns success

### Slash Command

- [ ] Executing `/ask what decisions were made about X` returns an ephemeral post with a synthesized answer and citations
- [ ] Executing `/ask` with no query text returns an ephemeral post with usage instructions
- [ ] The `/ask` command results respect the invoking user's channel permissions

### Resilience

- [ ] When the Gemini API is unavailable, processing items remain in "pending" status and are retried after the circuit breaker resets
- [ ] When a worker crashes mid-processing, the distributed mutex expires and another node picks up the item
- [ ] Historical backfill can be stopped and resumed — progress is tracked in the processing log and the backfill continues from where it left off

## Browser/E2E Tests

### RHS Panel

- [ ] Clicking the org-memory icon in the app bar opens the RHS panel with the "Ask your workspace" interface
- [ ] Clicking the icon again closes the RHS panel
- [ ] Typing a query in the input field and pressing Enter submits the query
- [ ] While the query is processing, a loading indicator is displayed
- [ ] After the query completes, the synthesized answer is rendered as formatted markdown in the response area
- [ ] Citation links in the response are clickable and navigate to the original post
- [ ] After receiving a response, a follow-up input field appears below it
- [ ] Submitting a follow-up query shows a context-aware response that references the previous exchange
- [ ] Submitting an empty query does nothing (no API call, no error)

### Thread Summary Display

- [ ] When viewing a thread that has been summarized, the thread summary and key takeaways are visible in the thread panel
- [ ] Extracted decisions and action items are displayed below the summary
- [ ] Threads without a summary do not show the summary panel

### Slash Command

- [ ] Typing `/ask what was decided about the API?` in the message input and pressing Enter shows an ephemeral response in the channel
- [ ] The ephemeral response contains a synthesized answer with citation links
- [ ] Citation links in the ephemeral response are clickable and navigate to the original post

### WebSocket Updates

- [ ] When a thread summary becomes available for a thread the user is viewing, a visual indicator appears without the user refreshing the page

## Manual Testing

**None** — all verification must be automated.
