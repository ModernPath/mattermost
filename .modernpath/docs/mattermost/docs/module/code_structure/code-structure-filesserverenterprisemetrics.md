# Code Structure: server/enterprise/metrics

**Tier:** module
**Angle:** code_structure
**Target:** `server/enterprise/metrics`

---

# Code Structure Documentation: server/enterprise/metrics

## Overview
The `server/enterprise/metrics` module provides a centralized infrastructure for collecting, managing, and reporting Prometheus-based metrics within the Mattermost enterprise platform. The module is organized around a primary implementation struct (`MetricsInterfaceImpl`) and several specialized wrappers that extend standard Prometheus types with application-specific logic, such as logging thresholds and dynamic label assignment.

## Directory & File Organization

| File | Responsibility |
| :--- | :--- |
| `metrics.go` | The central definition file. Implements `MetricsInterfaceImpl` which aggregates all system-wide Prometheus metrics (API, DB, Plugins, etc.). |
| `histogram.go` | Defines custom wrappers for Prometheus histograms (`HistogramVec`, `WrappedObserver`) to inject logging behavior. |
| `dynamic.go` | Provides abstractions for Prometheus counters and gauges (`DynamicCounter`, `DynamicGauge`) that allow for runtime label creation. |
| `metrics_test.go` | Contains integration and unit tests for metric increments and observations across various domains. |
| `histogram_test.go` | Validates the logging behavior of the custom histogram wrappers. |
| `main_test.go` | Entry point for the package test suite, coordinating global setup and teardown via `MainHelper`. |

## Key Components & Responsibilities

### Metrics Aggregation
- **`MetricsInterfaceImpl` (struct)**: Acts as the primary container for all metrics. It organizes a wide array of `prometheus.Counter`, `prometheus.Gauge`, and `prometheus.Histogram` types. It tracks subsystems including:
    - Database connections and performance.
    - API and HTTP request metrics.
    - WebSocket and Cluster activity.
    - Plugin execution and search operations.
    - Client-side (Mobile/Web) rendering and switch durations.

### Extended Observability (Wrappers)
- **`HistogramVec` & `WrappedObserver`**: These structs wrap standard Prometheus histogram functionality. They store bucket configurations and implement logic to log warnings via `mlog.LoggerIFace` when an observed value meets or exceeds the highest defined bucket threshold.
- **`DynamicCounter` & `DynamicGauge`**: These wrappers around `prometheus.CounterVec` and `prometheus.GaugeVec` allow the system to fetch or create metrics for specific label combinations on demand at runtime, rather than requiring all labels to be known at initialization.
- **`LoggerMetricsCollector`**: A specialized struct that utilizes dynamic metrics to track logging-specific telemetry, such as queue sizes, log counts, and dropped/blocked logs.

## Dependency Graph

### Internal Dependencies
The module integrates closely with Mattermost's internal libraries:
- `github.com/mattermost/mattermost/server/public/shared/mlog`: Used for logging metric threshold warnings.
- `github.com/mattermost/mattermost/server/public/model`: Provides data models used in metric context.
- `github.com/mattermost/mattermost/server/v8/einterfaces`: Likely defines the interfaces implemented by `MetricsInterfaceImpl`.
- `github.com/mattermost/mattermost/server/v8/channels/api4` & `testlib`: Used for test environment orchestration.

### External Dependencies
- `github.com/prometheus/client_golang/prometheus`: The core instrumentation library.
- `github.com/prometheus/client_golang/prometheus/collectors` & `promhttp`: Used for standard process metrics and HTTP exposition.
- `github.com/stretchr/testify/require`: Used for test assertions.

## Code Patterns & Architectural Decisions

### Wrapper/Decorator Pattern
The module frequently uses the Wrapper pattern (seen in `histogram.go` and `dynamic.go`) to extend the `prometheus` library. This allows the application to:
1.  Inject custom logging (`mlog`) into the metric observation flow.
2.  Provide a simplified interface for retrieving metrics with dynamic labels.

### Struct-based Aggregation
The `MetricsInterfaceImpl` uses a large struct to aggregate all metrics. This provides a single point of entry for the application to update telemetry, ensuring that metrics are initialized and updated consistently across the enterprise subsystem.

### Observer Pattern
The metrics system functions as an observer of application events (API calls, DB queries, plugin hooks), recording durations and counts without interfering with the primary business logic.

## Technical Diagrams

### Metric Wrapper Relationship
```mermaid
graph TD
    subgraph Prometheus_Library
        PV[prometheus.HistogramVec]
        PO[prometheus.Observer]
    end

    subgraph Enterprise_Metrics_Wrappers
        HV[HistogramVec] -->|wraps| PV
        WO[WrappedObserver] -->|wraps| PO
        HV -->|creates| WO
    end

    subgraph Logging_Integration
        WO -->|logs warnings to| mlog[mlog.LoggerIFace]
    end
```

### Dynamic Metric Organization
```mermaid
graph LR
    subgraph Dynamic_Metrics
        DC[DynamicCounter] -->|wraps| CV[prometheus.CounterVec]
        DG[DynamicGauge] -->|wraps| GV[prometheus.GaugeVec]
    end

    subgraph Logger_Collector
        LMC[LoggerMetricsCollector] --> DC
        LMC --> DG
    end
```

## Entry Points
- **Production**: `MetricsInterfaceImpl` in `metrics.go` is the central hub for all metric collection.
- **Testing**: `TestMain` in `main_test.go` coordinates the execution of the test suite, ensuring shared resources are managed via `testlib.MainHelper`.


---

## Summary

# Code Structure Documentation: server/enterprise/metrics
