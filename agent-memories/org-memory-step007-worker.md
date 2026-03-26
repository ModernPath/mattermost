# Step 007: Processing Worker Implementation Notes

## Key Files
- `server/worker.go` — Processing worker implementation (workerCallback, processItem, handleEmbedJob, handleExtractJob, recoverStaleItems)
- `server/worker_test.go` — Comprehensive tests for the worker

## Architecture
- Worker is scheduled via `cluster.Schedule` with 1-second interval in `OnActivate`
- `Plugin.processingJob` (type `interface{ Close() error }`) holds the scheduled job
- `Plugin.workerMetrics` (type `WorkerMetrics`) tracks atomic counters for processing stats
- Worker uses `clusterMutex` (custom per-post distributed mutex using KV store) with 2-second timeout

## Important Test Patterns

### Variadic Logging Mocks
The worker uses `p.client.Log.Debug/Info/Warn/Error()` with structured key-value pairs, producing variadic calls with 1 to 13+ arguments through the plugintest.API mock. Standard 3-arg mock expectations fail.

**Solution**: `setupVariadicLogMocks(api *plugintest.API)` registers mock expectations for argument counts 1 through 15 for all 4 log levels. Defined in `worker_test.go` but accessible across all test files in the package.

### Background Worker Goroutine in Tests
`cluster.Schedule` starts a background goroutine that calls `workerCallback()`. In tests that call `OnActivate`, this goroutine may fire and call `ConnQuery` on the mock driver.

**Solution**: 
1. `mockDriverForMigrations(driver)` adds `ConnQuery` mock returning `("", error)` and `ConnClose` mock
2. Tests that bypass `mockDriverForMigrations` must add their own `ConnQuery` mock
3. `ConnQuery` returns `(string, error)` not `(plugin.ResultContainer, error)` — returning an error prevents the need to mock full Rows lifecycle

### Test Cleanup
Tests with successful `OnActivate` should defer `p.processingJob.Close()` to stop the background goroutine.

## Build Command
Always use `GOWORK=off` when building/testing the plugin:
```
cd server/plugins/org-memory/server && GOWORK=off go test -count=1 -short ./...
```

## Constants
- `workerBatchSize = 10`
- `workerMaxRetries = 3`
- `workerStaleThresholdMs = 300000` (5 minutes)
- `workerMutexTimeout = 2 * time.Second`
- `workerMutexPrefix = "org_memory_post_lock_"`
- `workerThreadContextLimit = 10`
