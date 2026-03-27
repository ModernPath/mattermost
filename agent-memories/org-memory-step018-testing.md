# Step 018 - Server-side Integration Tests

## Plugin Module Location
- Module: `github.com/mattermost/mattermost-plugin-org-memory/server`
- go.mod: `/Users/pasivuorio/modernpath/mattermost/server/plugins/org-memory/server/go.mod`
- Must use `GOWORK=off` when running go commands because the server's go.work doesn't include this plugin module

## Build & Test Commands
```bash
cd /Users/pasivuorio/modernpath/mattermost/server/plugins/org-memory/server
GOWORK=off go test -v -count=1 -timeout 120s .           # Run all unit tests
GOWORK=off go test -v -count=1 -tags integration .        # Run integration tests (needs DB)
GOWORK=off go vet .                                        # Lint check
```

## Key Pattern: pluginapi KV.Set() calls api.KVSetWithOptions()
The `p.client.KV.Set(key, value)` method (from `pluginapi`) internally calls `api.KVSetWithOptions(key, valueBytes, model.PluginKVSetOptions{})`. So when asserting KV writes in tests, always use:
```go
api.AssertCalled(t, "KVSetWithOptions", key, value, mock.Anything)
```
NOT `api.AssertCalled(t, "KVSet", ...)`.

Similarly, `p.client.KV.Get(key, &value)` internally calls `api.KVGet(key)`.

## Test Files Created (Step 018)
- `testhelper_test.go` (314 lines) - TestHelper struct, 9 factory methods, 4 vector helpers
- `hooks_test.go` (1200 lines) - 42 tests for all 5 event hooks
- `channel_summary_worker_test.go` (845 lines) - 41 tests for daily/weekly summary workers
- `backfill_test.go` (1262 lines) - 44 tests for historical backfill system
- `integration_test.go` (788 lines) - 11 integration tests gated by `//go:build integration`

## Pre-existing Test Files (16 files, ~9,334 lines)
worker_test.go, api_test.go, plugin_test.go, configuration_test.go, debounce_test.go, 
rag_engine_test.go, webhook_test.go, chunker_test.go, circuit_breaker_test.go, 
rate_limiter_test.go, gemini_client_test.go, gemini_errors_test.go, 
gemini_integration_test.go, metrics_test.go, store_test.go, data_retention_test.go

## Total: 451 passing tests across 21 test files