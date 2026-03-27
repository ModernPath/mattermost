# Step 011: Channel Summary Worker

## What was built
- **channel_summary_worker.go** — Daily and weekly channel summary generation workers
- Daily worker: custom `makeWaitForDailySummaryHour()` targeting configured hour (default 8 AM)
- Weekly worker: `MakeWaitForRoundedInterval(168 * time.Hour)`
- Both use `cluster.Schedule` for single-node execution

## Key patterns
- `cluster.NextWaitInterval` signature: `func(now time.Time, metadata cluster.JobMetadata) time.Duration`
- `cluster.JobMetadata` has `LastFinished time.Time` — check `.IsZero()` for first run
- First run fires immediately by returning `time.Duration(0)` when `LastFinished.IsZero()`
- `channelSummaryJobs` struct holds both `*cluster.Job` handles with `Close()` method

## Hierarchical summarization
- Daily: thread summaries + extractions → channel daily summary
- Weekly: daily summaries → channel weekly summary
- Source material is assembled as structured text with thread citations `[Thread: post_id]`

## Store methods added
- `ThreadSummaryStore.ListActiveChannelIDsInWindow` — finds channels with activity
- `ExtractionStore.ListByChannelIDInWindow` — gets extractions for a channel+window
- `ChannelSummaryStore.ListByChannelAndTypeInWindow` — gets daily summaries for weekly rollup
- `ChannelSummaryStore.ListActiveChannelIDsByTypeInWindow` — finds channels with daily summaries

## GeminiClient addition
- `SynthesizeChannelSummary(ctx, sourceText, channelName, summaryType string) (string, error)`
- Uses temperature 0.2, llmTimeout (60s), topic-organized system prompt

## Gotchas
- `getChannelDisplayName` already existed in api.go — created `getChannelNameForSummary` wrapper to avoid duplicate method declaration
- Duplicate key errors (PostgreSQL 23505) handled gracefully — `isDuplicateKeyError()` helper
- Processing log entry uses generated summary ID as PostID so embedding worker can find it
- WebSocket events: `p.API.PublishWebSocketEvent` auto-prepends `custom_` prefix, so pass `org-memory_channel_summary_ready`
- Build requires `GOWORK=off` due to parent `server/go.work`

## Build & test
- `cd server/plugins/org-memory && GOWORK=off go build ./...`
- `cd server/plugins/org-memory && GOWORK=off go test ./...`
- `make verify` — cross-platform build for all 5 targets