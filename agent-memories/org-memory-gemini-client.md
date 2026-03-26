# Gemini Client Implementation (Step 004)

## SDK Version
- `google.golang.org/genai v0.7.0` — the Go SDK for Google Gemini
- Uses `genai.NewClient(ctx, &genai.ClientConfig{APIKey: key, Backend: genai.BackendGeminiAPI})`
- Methods: `client.Models.GenerateContent()`, `client.Models.EmbedContent()`
- Error type: `genai.APIError` (value type, not pointer) with `.Code` for HTTP status
- JSON output: `ResponseMIMEType: "application/json"` in `GenerateContentConfig`
- Helper: `genai.Ptr[T](val)` for optional pointer fields

## Files Created
- `gemini_types.go` — GeminiClient interface, ExtractionItem, ThreadSummaryResult, ContextPassage, SynthesisResult types
- `gemini_client.go` — Implementation using genai SDK, l2Normalize function
- `gemini_errors.go` — Error classification (retryable/non-retryable/rate-limit), ErrCircuitOpen, ErrRateLimited sentinels
- `circuit_breaker.go` — 3-state circuit breaker (closed/open/half-open) with KV store persistence
- `rate_limiter.go` — Exponential backoff (1s→60s cap, ±20% jitter) with KV store persistence
- Test files for all components

## Key Design Decisions
- Circuit breaker state in KV key `gemini_circuit_breaker`, rate limiter in `gemini_rate_limiter`
- Both use `pluginapi.KV.SetAtomicWithRetries` for cluster-wide consistency
- Non-retryable errors (400, 401, 403) bypass circuit breaker entirely
- Rate limit (429) triggers both backoff AND circuit breaker
- Timeouts: 30s embedding, 60s LLM operations
- `geminiClient` field on Plugin changed from `interface{}` to `GeminiClient` (typed interface)

## Plugin Lifecycle Integration
- OnActivate: creates CircuitBreaker → RateLimiter → GeminiClient (steps 8-9)
- OnConfigurationChange: reinitializes GeminiClient if API key/model names change, preserves CB/RL instances
