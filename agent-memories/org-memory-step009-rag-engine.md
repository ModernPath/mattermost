# Step 009: RAG Query Engine

## Key Files
- `server/plugins/org-memory/server/rag_engine.go` — RAG engine implementation
- `server/plugins/org-memory/server/rag_engine_test.go` — 34 unit tests

## Architecture
- `RAGEngine` interface with `Query()` and `FollowUp()` operations — mockable for step 010
- `ragEngine` struct holds `plugin.API` (raw API for GetPost/GetUser/etc), `pluginapi.Client` (for KV/Log), `Store`, and `GeminiClient`
- Constructor: `NewRAGEngine(pluginAPI plugin.API, client *pluginapi.Client, store Store, geminiClient GeminiClient)`

## Key Design Decisions
- Uses `plugin.API` directly for Mattermost CRUD (GetPost, GetUser, GetTeamsForUser, etc.) — NOT `pluginapi.Client` which doesn't expose these
- Uses `pluginapi.Client` for KV store (`client.KV.Get/Set`) and logging (`client.Log`)
- KV Set with TTL: `client.KV.Set(key, value, pluginapi.SetExpiry(duration))` — returns `(bool, error)`
- Permission cache key: `perms:{userId}` with 60s TTL
- Session key: `session:{userId}:{sessionId}` with 30min TTL
- Citation formatting uses regex `\[(\d+)\]` to replace markers with `[N](permalink)` markdown links
- Uses `model.PermissionReadChannelContent` (NOT `PermissionReadChannel`) — per spec requirement for content-level permission check

## Gotchas
- `pluginapi.KVService` has no `SetWithExpiry` method — use `Set()` with `pluginapi.SetExpiry()` option
- `pluginapi.Client` has no `API` field — must pass `plugin.API` separately
- Test helper `removeExpectedCallByMethod` is defined in `worker_test.go` and shared across test files — don't redefine it
- `model.PermissionReadChannelContent` is the correct permission constant (NOT `PermissionReadChannel`) — the spec explicitly requires content-level permission
