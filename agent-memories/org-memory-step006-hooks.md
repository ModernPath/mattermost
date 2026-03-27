# Step 006: Event Ingestion Hooks - Implementation Notes

## Key Implementation Details

### Files Created/Modified
- **Created:** `server/plugins/org-memory/server/hooks.go` — All 5 hook implementations + helpers
- **Modified:** `server/plugins/org-memory/server/plugin.go` — Added scheduler fields, init/shutdown, enabled teams caching
- **Modified:** `server/plugins/org-memory/server/store.go` — Added `MarkCompleteByPostID` to ProcessingLogStore
- **Modified:** `server/plugins/org-memory/server/sqlstore.go` — Implemented `MarkCompleteByPostID`
- **Modified:** Test files — Added KVList, KVDelete, LogDebug mock expectations

### Important Patterns
1. **JobOnceScheduler is a process-wide singleton** — `cluster.GetJobOnceScheduler()` returns the same instance across all calls. `Start()` fails with "already been started" on second call. OnActivate handles this gracefully by checking for "already" in the error message.
2. **Enabled teams caching** — Team ID set is cached on the Plugin struct under `configLock` and updated in both `OnActivate` and `OnConfigurationChange`.
3. **File entries in processing log** — File source type entries use the file ID (not post ID) as the `PostID` field to satisfy the UNIQUE constraint on `(PostId, JobType, SourceType)`.
4. **Text extraction** — Plugin implements its own text extraction for supported text file extensions since `server/platform/services/docextractor/` is an internal server package not accessible to plugins.

### Test Mock Requirements
Tests that call `OnActivate()` need these mock expectations:
- `api.On("KVGet", mock.Anything).Return(nil, nil).Maybe()` 
- `api.On("KVSetWithOptions", mock.Anything, mock.Anything, mock.Anything).Return(true, nil).Maybe()`
- `api.On("KVList", mock.Anything, mock.Anything).Return(nil, nil).Maybe()`
- `api.On("KVDelete", mock.Anything).Return(nil).Maybe()`
- `api.On("LogDebug", mock.Anything, mock.Anything, mock.Anything).Maybe()`

### Build Command
```bash
cd server/plugins/org-memory/server && GOWORK=off go build ./...
cd server/plugins/org-memory/server && GOWORK=off go test -count=1 -short ./...
```