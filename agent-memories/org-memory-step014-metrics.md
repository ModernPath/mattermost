# Step 014: Metrics and Observability

## What was built
- `metrics.go` — Prometheus metrics collector with interface, no-op impl, and concrete impl
- `metrics_test.go` — Comprehensive test suite for all metrics methods

## Key design decisions
- **Isolated registry**: Uses `prometheus.NewRegistry()` (not the global default) to avoid collisions
- **Namespace**: All metrics use `org_memory` namespace, producing names like `org_memory_processing_items_total`
- **Interface-based**: `MetricsCollector` interface enables no-op fallback and testing
- **GaugeFunc for live queries**: Queue depth, stale items, total embeddings use GaugeFunc callbacks that query the replica DB at scrape time
- **GaugeFunc safety**: All callbacks handle nil DB and errors gracefully (return 0)
- **Thread-safe circuit breaker state**: Uses `atomic.Int32` for concurrent access

## Important: Column name in GaugeFunc
The `ai_processing_log` table does NOT have a `StartedAt` column. The stale items callback uses `CreateAt` to detect stale items, matching the `FindStale` store method. Table columns: Id, PostId, JobType, SourceType, Status, ScheduleAt, ErrorMessage, RetryCount, CreateAt, CompleteAt.

## Circuit breaker state mapping
- CircuitClosed → 0
- CircuitHalfOpen → 1  
- CircuitOpen → 2
Helper: `circuitStateToInt()` converts `CircuitState` string to int.

## Metrics inventory
- **Processing**: items_total (CounterVec), errors_total (CounterVec), duration_seconds (HistogramVec), queue_depth (GaugeFunc), stale_items (GaugeFunc), items_ingested_total (Counter)
- **Gemini**: requests_total (CounterVec: operation, status), request_duration_seconds (HistogramVec), rate_limit_hits_total (Counter), circuit_breaker_state (Gauge)
- **RAG**: queries_total (CounterVec: type), query_duration_seconds (Histogram), search_results (Histogram), permission_cache_total (CounterVec), session_total (CounterVec), no_results_total (Counter)
- **Embedding**: generated_total (Counter), chunks_per_post (Histogram), total_stored (GaugeFunc)
- **Summary**: generated_total (CounterVec: type), channels_skipped_total (Counter), batch_duration_seconds (Histogram)
- **Webhook**: deliveries_total (CounterVec: status), delivery_duration_seconds (Histogram)
- **Retention**: rows_deleted_total (CounterVec: table)

## How to build
```bash
cd server/plugins/org-memory/server
GOWORK=off go build ./...
GOWORK=off go test ./...
```

## Plugin struct changes
- `metricsCollector` field: `MetricsCollector` interface (was `interface{}`)
- `metricsHandler http.Handler` field for ServeMetrics hook reuse
- OnActivate step 16 initializes metrics, falls back to no-op on failure
- `ServeMetrics` hook delegates to stored handler

## prometheus dependency
Added `github.com/prometheus/client_golang` (v1.23.2) to go.mod.