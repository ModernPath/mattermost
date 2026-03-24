# Interfaces: server/enterprise/metrics

**Tier:** module
**Angle:** interfaces
**Target:** `server/enterprise/metrics`

---

# Interfaces Documentation: `server/enterprise/metrics`

## Overview
The `server/enterprise/metrics` module provides the instrumentation infrastructure for the Mattermost enterprise platform. It functions primarily as a client for the **Prometheus** monitoring system, offering internal interfaces for recording application performance and usage data.

The module does not expose REST or GraphQL endpoints directly. Instead, it exposes Go-level interfaces (structs and methods) that are utilized by other subsystems (such as the logging system and API layers) to aggregate metrics like counters, gauges, and histograms.

## External Integrations

### Prometheus Client Library
The module integrates directly with the Prometheus Go client library to handle metric collection and exposition.

*   **Dependency:** `github.com/prometheus/client_golang/prometheus`
*   **Dependency:** `github.com/prometheus/client_golang/prometheus/promhttp`
*   **Role:** The module utilizes Prometheus primitives (`CounterVec`, `GaugeVec`, `HistogramVec`) to define and manage metrics. The import of `promhttp` suggests the module is capable of exposing metrics via HTTP, though the specific routing logic is not explicitly detailed in the provided analysis data.

## Internal Integration Points

### Logging System Integration
The module integrates with the internal logging framework to provide real-time metrics on log processing.

*   **Component:** `LoggerMetricsCollector` (defined in `dynamic.go`)
*   **Interface Methods:** The collector exposes methods that return interfaces compatible with the logging system (`mlog.Gauge`, `mlog.Counter`):
    *   `QueueSizeGauge`: Returns a gauge to track the size of specific logging queues.
    *   `LoggedCounter`: Returns a counter for logs processed.
    *   `ErrorCounter`: Returns a counter for errors encountered.
    *   `DroppedCounter`: Returns a counter for dropped logs.
    *   `BlockedCounter`: Returns a counter for blocked logs.

### Application Instrumentation Interface
The module exposes the `MetricsInterfaceImpl` struct (defined in `metrics.go`), which aggregates metrics for various domains including database connections, API performance, WebSocket activity, and search operations. This struct serves as the central point for instrumenting the application.

## Programmatic Interfaces

### Histogram Observation
The module provides a wrapper around Prometheus histograms to add logging capabilities when observations exceed defined thresholds.

*   **File:** `histogram.go`
*   **Interface:** `HistogramVec`
*   **Method:** `With(labels, userID)`
    *   **Returns:** `prometheus.Observer` (specifically a `WrappedObserver`)
    *   **Behavior:** Retrieves a metric observer with specific labels and user ID context.
    *   **Side Effect:** Panics if the underlying Prometheus metric retrieval fails.

### Dynamic Metric Retrieval
The module provides interfaces for retrieving metric instances dynamically at runtime based on label values.

*   **File:** `dynamic.go`
*   **Interface:** `DynamicCounter`
    *   **Method:** `GetCounter(labelValues)`
        *   **Returns:** `prometheus.Counter`, `error`
        *   **Error Handling:** Returns an error if the number of label values provided does not match the number of label names defined during construction.
*   **Interface:** `DynamicGauge`
    *   **Method:** `GetGauge(labelValues)`
        *   **Returns:** `prometheus.Gauge`, `error`
        *   **Error Handling:** Returns an error if the number of label values provided does not match the number of label names defined during construction.

## Error Handling
*   **Label Mismatch:** In `dynamic.go`, the `DynamicCounter` and `DynamicGauge` interfaces explicitly return errors when the provided label value counts do not match the metric definitions.
*   **Metric Retrieval Failure:** In `histogram.go`, the `HistogramVec.With` method triggers a panic if the metric retrieval fails, indicating a critical configuration or initialization error.
*   **Observation Thresholds:** The `WrappedObserver.Observe` method implements a logic rule where a warning log is emitted if an observed value meets or exceeds the highest configured bucket threshold.

## Dependencies
*   **External:**
    *   `github.com/prometheus/client_golang/prometheus`
    *   `github.com/prometheus/client_golang/prometheus/promhttp`
*   **Internal:**
    *   `github.com/mattermost/mattermost/server/public/shared/mlog` (For logging integration)
    *   `github.com/mattermost/mattermost/server/public/model` (For data models)
    *   `github.com/mattermost/mattermost/server/v8/einterfaces` (For enterprise interfaces)


---

## Summary

# Interfaces Documentation: `server/enterprise/metrics`
