# Step 008: Thread Debounce and Summarization - Implementation Notes

## Files Created/Modified
- **Created:** `server/plugins/org-memory/server/debounce.go` — Full debounce handler: parseProps, filterThreadPosts, enrichPostsWithUsernames, buildThreadConversationText, summarizeLargeThread (map-reduce), storeThreadSummary, storeThreadExtractions, queueUnprocessedPostEmbeddings, createSummaryProcessingEntry, handleDebounceGeminiError, publishThreadSummaryEvent
- **Created:** `server/plugins/org-memory/server/debounce_test.go` — 30+ tests covering all paths
- **Modified:** `server/plugins/org-memory/server/hooks.go` — Removed placeholder `handleDebounceJob`; it's now in debounce.go
- **Modified:** `server/plugins/org-memory/server/worker.go` — Added "summary" source type to `handleEmbedJob` switch statement. Loads summary text from ThreadSummaryStore for embedding.

## Key Design Decisions
1. **Separate file** — All debounce logic in `debounce.go` to keep hooks.go clean. The `handleDebounceJob` method is called from `dispatchScheduledJob` in hooks.go.
2. **Props parsing** — Props arrive as `map[string]string` when first scheduled but `map[string]interface{}` after KV deserialization. The parser handles both.
3. **Retry via rescheduling** — On Gemini failure, the job is rescheduled (not retried inline) using the same `JobOnceScheduler.ScheduleOnce`. Retry count is tracked in props.
4. **Map-reduce for large threads** — Threads >100 messages are split into groups of 50, each summarized separately, then group summaries synthesized into a final result. Extraction items from all groups are merged.
5. **Summary embedding** — A processing log entry with `SourceType="summary"` is created. The worker's `handleEmbedJob` loads the summary from `ThreadSummaryStore.GetByRootID()`.
6. **WebSocket event** — Event name `thread_summary_ready` is passed to `PublishWebSocketEvent`. Plugin API auto-prefixes it to `custom_org-memory_thread_summary_ready`.

## Build & Test
```bash
cd server/plugins/org-memory/server && GOWORK=off go build ./...
cd server/plugins/org-memory/server && GOWORK=off go test -count=1 -short ./...
```