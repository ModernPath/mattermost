# AI Spec Review

## Overall Assessment
High-quality specs with exceptional detail, but contains several schema/interface conflicts that will cause the builder to fail at implementation time.

## Critical Issues

### 1. Processing log schema cannot accommodate post + file embeddings (steps 003, 006, 007)
The `ai_processing_log` table has a UNIQUE constraint on `(PostId, JobType)` (step 003, line 143). Step 006 says to "create an additional processing log entry with job type 'embed' and source type 'file'" for file attachments — but the table has no `SourceType` column, and the unique constraint means you cannot create two "embed" entries for the same `PostId` (one for the post message, one for the attached file). The builder will hit a constraint violation when implementing step 006 for posts with attachments.

**Fix:** Either add a `SourceType` column to `ai_processing_log` and change the unique constraint to `(PostId, JobType, SourceType)`, or redesign the file processing approach to bundle file content with the post's embed job (e.g., the worker fetches file content during embed processing rather than having a separate processing log entry).

### 2. Gemini client interface insufficient for thread summarization (steps 004, 008)
Step 004 defines the "extract knowledge" operation as returning "typed extraction items (decision, action_item, topic) with content and optional metadata." Step 008 expects the same operation to also return "a concise summary of the thread discussion" and "a list of key takeaways." The interface as defined in step 004 has no return type for summary text or key takeaways — only extractions.

**Fix:** Either add a fourth operation to the Gemini client interface (e.g., "summarize and extract" that returns a combined result with summary text, key takeaways, AND typed extractions), or extend the "extract knowledge" return type to include optional summary and takeaways fields. Step 004's acceptance criteria must be updated to match.

### 3. No real-time code path creates "extract" processing log entries (steps 006, 007)
Step 006 (MessageHasBeenPosted) only creates entries with job type "embed." The processing worker (step 007) has an "extract" handler, and the processing log supports "extract" as a job type — but no real-time hook ever creates "extract" entries for individual posts. Thread-level extraction happens directly in step 008 (debounce handler) without the processing log. Individual post-level extraction in real-time is never triggered.

Step 017 (backfill) creates both "embed" and "extract" entries, making backfilled posts get individual extraction while real-time posts do not. This inconsistency seems unintentional.

**Fix:** Either step 006 should create both "embed" and "extract" processing log entries for each new post, or the specs should explicitly state that individual post extraction only happens during backfill and thread-level extraction (via debounce) is the only real-time extraction path. The current specs are silent on this design decision, which will confuse the builder.

### 4. DailySummaryHour config setting is never consumed (steps 002, 011)
Step 001/002 define a `DailySummaryHour` configuration field (default 8, "The hour of day at which daily summaries are generated"). Step 011 schedules the daily worker using `MakeWaitForRoundedInterval(24 * time.Hour)`, which aligns to 24-hour boundaries from the epoch — it does NOT schedule at a specific hour. The `DailySummaryHour` config value is defined, loaded, stored in the config struct, but never read by any component. The builder will implement a config field that has no effect.

**Fix:** Step 011 needs to use a custom wait function that calculates the next occurrence of the configured hour (similar to `GenerateNextStartDateTime` referenced in step 011's own Related Code section), or the `DailySummaryHour` config field should be removed from steps 001/002 if round-interval scheduling is the actual intent.

### 5. Missing backfill cancel/pause API endpoint (steps 010, 017)
Step 017 references pause/cancel functionality: "When the admin sends a cancellation request (via a mechanism such as `POST /api/v1/admin/backfill` with a `cancel` action, or a dedicated cancel endpoint)." However, step 010's endpoint definition for `POST /api/v1/admin/backfill` only handles triggering a new backfill — there is no cancel action, no resume action, and no dedicated cancel endpoint in the 13 endpoints listed. The builder implementing step 010 has no specification for cancel/resume, and step 017's pause/resume acceptance criteria reference an endpoint that doesn't exist.

**Fix:** Add cancel/resume to the backfill endpoint definition in step 010 (e.g., `POST /api/v1/admin/backfill` accepts an `action` field: "start", "pause", "resume"), or add a dedicated `DELETE /api/v1/admin/backfill/{channel_id}` endpoint for cancellation. Update step 010's acceptance criteria to include these operations.

### 6. Post edit reprocessing conflicts with idempotent processing log design (steps 003, 006)
Step 003 says the processing log create operation is "idempotent — ignore if duplicate PostId+JobType exists." Step 006 says when a post is edited, "create a new processing log entry with status 'pending' and job type 'embed' for the post" and notes "the store's unique constraint means this either creates a new entry or the worker will pick up the latest pending entry." These are contradictory: if the create operation ignores duplicates, an edit to an already-processed post (whose processing log entry has status "complete") will NOT create a new pending entry — the existing "complete" entry will be left unchanged and the post will not be reprocessed.

**Fix:** Step 003 needs an upsert operation for the edited-post case that resets status to "pending" when the entry already exists with status "complete". The idempotent create (skip if exists) is correct for initial ingestion, but edits require a different operation that resets the status. Define both operations in the store interface.

## Suggestions

### Step granularity concerns
- **Step 003** is the largest step by scope: 7 table definitions with columns/indexes/constraints, a full store interface with ~25+ methods across 7 categories, plus a schema migration runner, plus OnActivate wiring. This will produce 1000+ lines of code across at least 3-4 files (migration SQL, store interface, store implementation, store tests). Consider splitting into two steps: one for schema migration (table DDL) and one for the store interface implementation.
- **Step 010** defines 13 HTTP endpoints plus a slash command handler. Each endpoint has auth, validation, business logic delegation, and response formatting. This is likely 500+ lines of router + handler code. Consider splitting into core query/summary endpoints (user-facing) and admin endpoints (backfill/status/webhooks).
- **Step 014** defines 30+ individual metric instruments across 9 categories. While conceptually simple, the boilerplate is substantial. The step is manageable if the builder treats it as mechanical registration, but it touches every other component to add instrumentation call sites.

### ai_query_log foreign key missing CASCADE (step 003)
The `ai_query_log` table defines `UserId VARCHAR(26), not null, foreign key to Users(Id)` without specifying ON DELETE CASCADE. Requirements state "All foreign keys to Mattermost core tables (Posts, Channels, Users) use ON DELETE CASCADE." If a user is deleted, the FK would prevent deletion. Either add CASCADE or remove the FK (query log is write-only audit data where a dangling user ID is acceptable).

### Thread summary embedding source type ambiguity (steps 007, 008)
Step 008 creates a processing log entry with "source type 'summary'" for thread summary embedding. But the processing log table (step 003) has no `SourceType` column. Step 007's embed handler says "If 'file', retrieve the extracted file text from the KV store." How does the worker know whether to use the post message, file content, or summary text? Without a SourceType column in the processing log, the worker has no way to distinguish these cases.

This overlaps with Critical Issue #1 — the processing log needs a SourceType column (or equivalent mechanism) to distinguish post/file/summary content sources.

### Extraction editing triggers re-embedding but not re-extraction (step 010)
The extraction edit endpoint (PUT /extractions/{id}) "triggers re-embedding" by creating a processing log entry with job type "embed." But if the extraction content changed, shouldn't the entity mentions also be updated? The current spec only re-embeds, leaving entity mentions based on the pre-edit content.

### WebSocket event naming (steps 008, 011, 016)
Step 008 says to publish event `custom_org-memory_thread_summary_ready` and notes "the event name is automatically prefixed with `custom_{pluginid}_`" by `PublishWebSocketEvent`. This means the code should pass `thread_summary_ready` as the event name (the server adds the prefix). Step 016's WebSocket handler registers for the full name `custom_org-memory_thread_summary_ready`. Step 011 uses `custom_org-memory_channel_summary_ready`. This is correct but could confuse the builder — clarify in step 008 that the code passes the unprefixed name to `PublishWebSocketEvent` while the webapp registers with the fully-prefixed name.

### Token estimation accuracy for non-English text (step 005)
The chunking engine uses "4 characters per token" as a heuristic. This is reasonable for English but significantly inaccurate for CJK languages (where 1-2 characters ≈ 1 token) and heavily technical text (where variable names inflate character-to-token ratios). If the target workspace uses non-English languages, chunks will be undersized. This is acceptable as a v1 limitation but should be documented as such in the step.

## Per-File Notes

### requirements.md
No issues. Clear, well-structured, with specific success criteria and explicit constraints.

### architecture.md
- The "Thread Debounce Handler" section (§3) says "The singleton scheduler callback dispatches to different handlers based on a key prefix convention — debounce jobs use a 'debounce:' prefix, while backfill jobs use a 'backfill:' prefix." This is a design decision that belongs in the step specs (006, 008, 017) rather than just the architecture doc. It IS documented in the steps, so this is fine, but the architecture doc should note that the debounce handler also performs extraction directly (not via the processing log), which is an important architectural detail.
- The architecture references `GetInternalMasterDB()` in the constraints section but `StoreService.GetMasterDB()` in the integration points section. The correct plugin API is `pluginapi.StoreService.GetMasterDB()` — the constraints section's reference is misleading.

### testing.md
- The "Manual Testing" section says "None — all verification must be automated." This is good.
- The testing plan lists extraction editing tests that verify "re-embedding" but doesn't test whether entity mentions are updated after an extraction edit. Since the spec only re-embeds (doesn't re-extract entity mentions), the test plan is consistent with the spec, but this represents a gap in the feature itself.

### overview.md
- The step descriptions are concise and accurate summaries of each step file.
- No issues with ordering or dependency descriptions.

### 001.md
- References cleaning up "server/plugins/org-memory/server/dist/" and "webapp/dist/" — these are relative paths. The builder should understand these are relative to the plugin root.
- No other issues. Clear scaffold definition.

### 002.md
No issues. Well-structured lifecycle management with clear acceptance criteria.

### 003.md
- **Critical**: Missing SourceType column in `ai_processing_log` (see Critical Issue #1).
- **Critical**: Idempotent create vs. edit reprocessing conflict (see Critical Issue #6).
- **Suggestion**: `ai_query_log` FK to Users(Id) should specify ON DELETE CASCADE (or remove the FK entirely).
- The step is very large — 7 tables + full store interface + OnActivate wiring. See granularity suggestion above.

### 004.md
- **Critical**: Interface doesn't support thread summarization output (see Critical Issue #2).
- The step is otherwise very well specified. Resilience patterns (backoff, circuit breaker) are described with precise thresholds and state transitions.

### 005.md
No issues. The chunking algorithm is described step-by-step with clear edge cases. Acceptance criteria are testable and specific.

### 006.md
- **Critical**: File attachment processing creates duplicate `(PostId, 'embed')` entries that violate the unique constraint (see Critical Issue #1).
- **Critical**: Only "embed" entries are created, not "extract" (see Critical Issue #3).
- The `FileWillBeUploaded` hook stores extracted text in KV store keyed by file ID — this is a reasonable approach, but there's no cleanup mechanism if the file upload is abandoned (no post is ever created for the file). The KV entry would persist indefinitely. Consider adding a TTL.
- Acceptance criterion "All hook handlers return quickly — no Gemini API calls, no heavy computation, only database writes and scheduler operations" is testable, but "quickly" is subjective. Consider adding a measurable threshold (e.g., "complete within 100ms").

### 007.md
- The step references processing entries with source type "file" and "summary" but the processing log table has no SourceType column. The worker's embed handler needs to know the content source to determine what to embed. See Critical Issue #1 / suggestion about SourceType.
- "Delete previous embeddings — Before storing new embeddings (for reprocessing due to post edits), delete any existing embeddings for this post ID and source type." References "source type" filtering that doesn't exist in the schema.
- Otherwise well-structured with clear status transitions, retry logic, and panic recovery.

### 008.md
- **Critical**: Calls "knowledge extraction operation" expecting summary + takeaways + extractions, but the interface only returns extractions (see Critical Issue #2).
- The map-reduce approach for large threads (>100 messages) is well-described but adds significant complexity. Consider whether this should be a separate follow-up step.
- Error handling for Gemini failures (reschedule at 60s, 3 retries) is well-defined.

### 009.md
- The direct message channel handling is identified as a gap: "GetChannelMembersForUser with an empty string as teamID may not work." The spec acknowledges the problem but doesn't provide a definitive solution, leaving the builder to figure it out.
- "Use the replica database" for vector search is specified, which is good for production, but the plugin accesses the DB via `pluginapi.StoreService.GetMasterDB()` — there's also `GetReplicaDB()`. This is correctly referenced.
- Well-specified overall with clear permission resolution, caching, and citation formatting.

### 010.md
- **Critical**: Missing backfill cancel/pause endpoint (see Critical Issue #5).
- The step defines 13 endpoints + slash command — very large scope. See granularity suggestion.
- Content-Type enforcement returning 415 on non-JSON is specified, which is good. But what about GET requests that may have query params — the spec correctly limits this to POST/PUT.

### 011.md
- **Critical**: DailySummaryHour config is unused (see Critical Issue #4).
- The enumeration of active channels is left as "Option A or Option B" — the builder must decide. This is acceptable flexibility but could cause implementation variance.
- Time zone handling is explicitly called out as a limitation, which is good.

### 012.md
- "3 failed retries (4 total attempts including the original)" — the wording is slightly ambiguous. Step 012's deliverables section says "retry up to 3 times with exponential backoff (1s, 2s, 4s waits between retries)" and "After 3 failed retries, the delivery is logged as failed" — this means 1 initial attempt + 3 retries = 4 total attempts. The acceptance criteria say "retried up to 3 times" which is consistent. Wording is clear enough.
- No other issues. Well-scoped step.

### 013.md
- Channel summary retention thresholds (90 days daily, 365 days weekly) and processing log retention (30 days) are compile-time constants. This is fine but the builder should know these are hardcoded, not configurable.
- The orphan detection approach (checking which PostIds no longer exist in Posts) requires a LEFT JOIN or NOT EXISTS subquery against the Posts table. For large tables, this could be expensive. The batch deletion pattern mitigates this.
- Well-specified with clear batch semantics.

### 014.md
- Very detailed metric definitions. 30+ instruments across 9 categories.
- The GaugeFunc for "total embeddings" (`SELECT COUNT(*) FROM ai_embeddings WHERE DeleteAt = 0`) could be slow on large tables. The spec acknowledges this and suggests `pg_class.reltuples` as an alternative. Good.
- The no-op fallback is a good design decision.
- No issues.

### 015.md
- References `window.PostUtils.formatText` and `messageHtmlToComponent` — these are real Mattermost APIs available to plugins. Good.
- The citation link format is described as `[1](/{teamName}/pl/{postId})` in step 015, but step 009 formats as `{SiteURL}/pl/{postId}`. These are different formats — one uses a relative URL with team name, the other uses the absolute SiteURL. The builder needs to know which format the backend produces.
- The `registerAppBarComponent` with `rhsComponent` pattern is well-documented and correct.

### 016.md
- Well-structured extension of step 015.
- The post dropdown menu action is marked as optional, which is appropriate.
- WebSocket event handler registration correctly uses the full prefixed event name.
- The reconnect handler's stale loading detection (>30 seconds) is a nice touch.

### 017.md
- **Critical**: References cancel/pause mechanism that has no API endpoint (see Critical Issue #5).
- The compound cursor pattern `(CreateAt, Id)` is well-described but the available plugin API methods (`GetPostsSince`, `GetPostsForChannel`, `GetPostsAfter`) don't natively support compound cursors. The builder will need to implement cursor filtering in application code after fetching posts via the available API. This is feasible but the spec could be more explicit about how to bridge the gap.
- Thread backfill coordination (collecting root IDs, creating "summarize" entries) is well-thought-out.

### 018.md
- Comprehensive test organization covering all testing.md items.
- The integration test gating via build tag or environment variable is a good pattern.
- Deterministic embeddings for integration tests (known cosine distances) is well-specified.
- No issues.

### 019.md
- Good use of Playwright route interception to avoid Gemini dependency.
- The shared route interception helper module is a good pattern.
- Citation link navigation test depends on creating real posts during setup, which is a realistic E2E approach.
- No issues.
