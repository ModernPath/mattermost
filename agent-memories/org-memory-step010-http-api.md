# Step 010: HTTP API Router and Slash Command Handler

## Files Created
- `server/plugins/org-memory/server/api.go` — Main HTTP API implementation
- `server/plugins/org-memory/server/api_test.go` — Comprehensive test suite

## Files Modified
- `server/plugins/org-memory/server/plugin.go` — Updated /ask command registration

## Key Patterns
- Plugin source lives in `server/plugins/org-memory/server/` (not the root)
- Go module: `github.com/mattermost/mattermost-plugin-org-memory/server`
- Must use `GOWORK=off` when running `go test` or `go vet` due to parent go.work
- Mock store, Gemini client, and variadic log mocks are defined in `worker_test.go`
- Tests use `plugintest.API`, `plugintest.NewDriver(t)`, and `pluginapi.NewClient()`
- Plugin HTTP handlers receive paths with `/plugins/{plugin_id}` already stripped

## API Structure
- 13 endpoints under `/api/v1/`
- Authentication via `Mattermost-User-Id` header (set by server after session validation)
- Admin endpoints check `HasPermissionTo(userId, PermissionManageSystem)`
- Channel endpoints check `HasPermissionToChannel(userId, channelId, PermissionReadChannelContent)`
- KV store used for: webhook configs (prefix `webhook:`), backfill progress (prefix `backfill_progress:`)
- RAG engine created per-request via `NewRAGEngine(p.API, p.client, p.store, p.geminiClient)`

## Test Patterns
- `setupAPITestPlugin()` creates a Plugin with all mocked dependencies
- `executeHTTPRequest()` builds and executes httptest requests through ServeHTTP
- `filterExpectedCalls()` helper to re-mock specific KVGet calls for different test scenarios
- All mock stores reused from `worker_test.go` (same package `main`)
