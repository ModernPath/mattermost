# Step 012: Outbound Webhook Dispatcher

## Files Created/Modified
- **server/webhook.go** (NEW) — Core webhook dispatcher with:
  - `WebhookDispatcher` struct with pluginapi client, HTTP client, and failed delivery tracking (sync.Map)
  - `WebhookPayload`, `WebhookExtractionItem`, `WebhookMetadata` types
  - `ExtractionEvent` type (input from worker/debounce)
  - CRUD: `CreateWebhook`, `ListWebhooks`, `GetWebhookByID`, `DeleteWebhook`, `FindWebhooksByChannel`
  - `DispatchWebhooks` — groups by channel, finds matching webhooks, filters by type, dispatches concurrently
  - `deliverToWebhook` — sends HTTP POST with retries (1s, 2s, 4s backoff), 30s timeout
  - `computeHMACSignature` — HMAC-SHA256 hex-encoded
  - `sendHTTPPost` — HTTP POST with Content-Type JSON, optional HMAC header, response size limit
  - `recordFailure`, `GetFailedDeliveryCount`, `GetTotalFailedDeliveries` — in-memory atomic counters
  - `redactURL` — removes query params for safe logging

- **server/webhook_test.go** (NEW) — 40 tests covering HMAC, CRUD, dispatch, retries, concurrency, payloads, failure tracking

- **server/api.go** (MODIFIED):
  - Added `CreatedBy` field to `webhookConfig` struct
  - Updated `handleWebhookCreate` to use dispatcher when available, sets CreatedBy

- **server/plugin.go** (MODIFIED):
  - Added `webhookDispatcher *WebhookDispatcher` field to Plugin struct
  - Initialize in OnActivate step 15

- **server/worker.go** (MODIFIED):
  - Added webhook dispatch after `handleExtractJob` stores extractions (fire-and-forget)

- **server/debounce.go** (MODIFIED):
  - Added webhook dispatch after `storeThreadExtractions` stores thread-level extractions

## Key Design Decisions
- Dispatcher is a separate struct (not embedded in Plugin) for testability
- Uses sync.Map for thread-safe failed delivery counters
- HTTP client configured with 30s timeout and no redirect following
- KV store prefix `webhook:{channelId}:{webhookId}` for channel-scoped lookups
- Retries: 4 total attempts (1 original + 3 retries) with exponential backoff
- Dispatches concurrently to multiple webhooks using sync.WaitGroup
- Empty extraction list returns immediately (no KV lookups)
- Delivery failures don't affect processing log status

## Build/Test
- `GOWORK=off go build .` — compiles clean
- `GOWORK=off go test -count=1 -short .` — all tests pass (including 40 new webhook tests)
