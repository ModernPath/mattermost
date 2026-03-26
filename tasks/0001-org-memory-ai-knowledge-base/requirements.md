# Requirements

## Problem Statement

Mattermost workspaces accumulate vast amounts of institutional knowledge in conversations — decisions, action items, technical discussions, project updates — but this knowledge is effectively lost once threads scroll out of view. Users cannot find past decisions, new team members cannot onboard from historical context, and critical action items slip through the cracks.

We need a self-contained Mattermost plugin ("Organizational Memory") that transforms conversations into a structured, queryable knowledge base. Users should be able to ask natural language questions and get accurate, permission-aware answers with citations linking back to original messages.

## Success Criteria

### Core Pipeline
- [ ] Messages posted in Mattermost channels are automatically captured and processed in the background without blocking the user experience
- [ ] Thread conversations are summarized after a configurable period of inactivity (default 120 seconds), with the debounce timer resetting on each new post in the thread
- [ ] The system extracts structured knowledge from conversations: decisions made, action items assigned, and topics discussed
- [ ] All processed content is embedded as vectors for semantic similarity search
- [ ] File attachments (PDFs, documents, archives) have their text content extracted and included in the knowledge base
- [ ] Bot posts are skipped by default (configurable)
- [ ] Processing is idempotent — reprocessing the same post produces the same result without duplicates

### Search & Retrieval
- [ ] Users can ask natural language questions via an "Ask your workspace" interface and receive synthesized answers drawn from relevant conversations
- [ ] Search results respect Mattermost channel permissions — users only see answers derived from channels they are members of
- [ ] Every answer includes citations with clickable links back to the original source messages
- [ ] When the system lacks sufficient information to answer a query, it clearly states so rather than fabricating an answer
- [ ] Users can ask follow-up questions that maintain conversational context from previous exchanges within the same session

### Summaries & Insights
- [ ] Rolling daily and weekly channel summaries are automatically generated on a configurable schedule
- [ ] Users can view an entity timeline — a chronological cross-channel view of all mentions and discussions about a specific project, technology, or person

### User Interface
- [ ] A right-hand sidebar (RHS) panel provides the primary "Ask your workspace" interface with a text input, response display area, and citation links
- [ ] A `/ask` slash command provides quick query access that responds with results in the channel
- [ ] Thread summaries, key takeaways, and extracted decisions/action items are viewable in a thread header panel
- [ ] The UI is minimal and functional — text input, markdown-rendered responses, and clickable citation links; visual polish is deferred

### Data Management
- [ ] Extracted knowledge (decisions, action items, topics) can be manually edited by users, and edits trigger re-embedding to keep search results consistent
- [ ] When source posts are deleted (by user action or data retention policies), all derived knowledge (embeddings, extractions, entity mentions) is automatically cleaned up
- [ ] An admin can trigger a historical backfill to process existing messages that predate the plugin's installation, with progress tracking and ability to resume if interrupted

### Integrations
- [ ] Outbound webhooks can be configured to push extracted action items and decisions to external systems (e.g., Jira, GitHub) when new knowledge is extracted
- [ ] Webhook configurations are managed via admin API endpoints

### Operations & Administration
- [ ] Admins can enable or disable the plugin per team
- [ ] All user queries are logged for audit and compliance purposes (who asked what, when, which channels were searched, result count, latency)
- [ ] When a user is deactivated in Mattermost, the system handles cleanup appropriately
- [ ] The plugin exposes Prometheus metrics for monitoring pipeline health, query latency, processing throughput, and error rates
- [ ] The plugin implements resilience patterns (backoff, circuit breaker) for external API calls to the LLM provider to handle rate limits and transient failures gracefully

## Constraints

### Technical
- **Mattermost plugin**: Must be a self-contained Mattermost plugin — no modifications to Mattermost core server code, no sidecar services, no external worker processes
- **LLM provider**: Google Gemini 2.5 Flash for all LLM tasks (summarization, extraction, RAG synthesis). Single model, not tiered.
- **Embedding provider**: Google gemini-embedding-001 at 768 dimensions. Embeddings must be L2-normalized before storage for correct cosine similarity.
- **Gemini SDK**: Use the native Google AI Go SDK (`google.golang.org/genai`), not an OpenAI-compatible proxy
- **Vector database**: pgvector PostgreSQL extension with HNSW cosine similarity indexing. Access via Mattermost's `GetInternalMasterDB()` which returns a raw database connection.
- **Async processing**: Use the `pluginapi/cluster` package for all background work — `JobOnceScheduler` for thread debounce, `Schedule()` for recurring workers, `Mutex` for distributed locking across cluster nodes. Plugins cannot access Mattermost's server-level job scheduler.
- **ID format**: All new table IDs must use Mattermost's standard ID generation — 26-character base32-encoded UUID v4 strings (VARCHAR(26)), consistent with Posts, Channels, and Users tables
- **API routing**: All endpoints under `/plugins/org-memory/api/v1/*` via plugin ServeHTTP — no registration on Mattermost's API4 routes
- **File extraction**: Reuse Mattermost's built-in docextractor service for PDF, document, and archive text extraction
- **Multi-turn state**: Conversation history for follow-up queries stored in Plugin KV store (`KVSet`/`KVGet`), not a database table
- **Webhook config storage**: Outbound webhook configurations stored in Plugin KV store (key pattern: `webhook:{channel_id}:{id}`), not a database table
- **Chunking**: Semantic boundary splitting — split by paragraph then sentence boundaries, target ~500 tokens per chunk with 10% overlap between adjacent chunks, maximum 32 chunks per post

### Database Schema
- Seven new tables: `ai_embeddings`, `ai_extractions`, `ai_thread_summaries`, `ai_channel_summaries`, `ai_entity_mentions`, `ai_processing_log`, `ai_query_log`
- All foreign keys to Mattermost core tables (Posts, Channels, Users) use ON DELETE CASCADE
- Soft delete pattern (DeleteAt column) on embeddings and extractions, consistent with Mattermost conventions
- Timestamps as BIGINT (Unix milliseconds), consistent with Mattermost conventions

### Operational
- Must function correctly in Mattermost high-availability (multi-node) deployments — distributed mutex prevents duplicate processing
- Plugin minimum server version: 9.5.0
- pgvector extension must be enabled on the PostgreSQL instance

## Non-Goals

- **Custom embedding model hosting** — we use Google's hosted embedding API, not self-hosted models
- **Multi-provider LLM support** — this plugin is Gemini-only; no abstraction layer for swapping to OpenAI/Anthropic/etc.
- **Rich entity timeline UI** — entity timelines are available via API; a polished UI for browsing them is deferred
- **Webhook configuration UI** — webhook management is API-only for now; no System Console UI for configuring webhooks
- **Advanced search filters/facets** — the initial UI provides natural language search only; date range filters, channel scoping, and result type faceting are deferred
- **Dark mode optimization** — the minimal UI uses standard Mattermost theme tokens but does not have dedicated dark mode testing or polish
- **Accessibility audit** — basic compliance via semantic HTML but no formal WCAG audit
- **Real-time streaming responses** — initial implementation returns complete responses; streaming/typewriter effect is deferred
- **Cross-workspace federation** — the plugin operates within a single Mattermost instance only
- **Mobile app integration** — the RHS panel and custom UI components target the web/desktop client; mobile is not in scope
- **Data export** — no bulk export of extracted knowledge to external formats
- **Custom extraction types** — the system extracts decisions, action items, and topics; user-defined extraction categories are not supported
