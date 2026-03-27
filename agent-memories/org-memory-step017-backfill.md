# Step 017: Historical Backfill System

## Files
- `server/backfill.go` — Core backfill handler, post fetching, thread tracking, progress estimation
- `server/api.go` — backfillRequest/backfillProgress types, start/pause/resume handlers, admin status enrichment
- `server/hooks.go` — dispatchScheduledJob routes `backfill:` prefix to handleBackfillJob
- `server/metrics.go` — 4 backfill metrics (batches_processed, posts_scanned, posts_queued, duration)

## Architecture
- Backfill does NOT call Gemini — only creates processing log entries for the existing worker (step 007)
- Uses `JobOnceScheduler` with `backfill:{channelId}` key prefix for batch scheduling
- Compound cursor `(CreateAt, PostId)` for deterministic resumable pagination
- Initial batch uses `GetPostsSince`, subsequent batches use `GetPostsAfter`
- Thread roots tracked in separate KV key `backfill_threads:{channelId}`
- Progress persisted in KV under `backfill_progress:{channelId}`

## Key Constants
- Default batch size: 100
- Default delay: 500ms
- Max consecutive errors before stopping: 10
- Retry delay: 5000ms

## Gotchas
- `JobOnceScheduler` is a process-wide singleton (`sync.Once`) — test setup must handle this
- Pause race condition: batch handler re-checks KV status before saving to avoid overwriting admin's pause
- Nil scheduler check must happen before storing any state to avoid stuck "running" backfills
- `GOWORK=off` required for building due to workspace configuration

## Build & Test
```bash
cd server/plugins/org-memory/server
GOWORK=off go build ./...
GOWORK=off go test ./...
```