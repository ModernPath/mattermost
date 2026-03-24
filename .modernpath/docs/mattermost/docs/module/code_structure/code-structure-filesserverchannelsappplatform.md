# Code Structure: server/channels/app/platform

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/platform`

---

# Code Structure Documentation: `server/channels/app/platform`

## Overview
The `platform` module serves as the foundational infrastructure and service orchestration layer for the Mattermost server. It defines the `PlatformService` struct, which acts as a central hub for non-entity-specific functionalities including database abstraction (via a layered store), configuration management, cluster coordination, WebSocket communication, and licensing.

The module is characterized by a **Layered Architecture** and heavy use of the **Observer Pattern** to handle dynamic reconfigurations without service restarts.

---

## Core Components and Responsibilities

### 1. PlatformService (`service.go`)
The central orchestrator of the module.
- **Initialization**: Uses the `New` function with **Functional Options** (`Option`) and a `ServiceConfig` struct.
- **Store Layering**: Combines SQL, retry, search, timer, and local cache layers into a unified data access interface.
- **Lifecycle**: Manages the startup and shutdown of sub-services like metrics, search engines, and cluster discovery.

### 2. WebSocket Infrastructure
The module implements a high-performance, reliable real-time communication system.
- **Hub Sharding (`web_hub.go`)**: To optimize CPU usage, the system spawns multiple `Hub` instances (equal to CPU count). Users are assigned to specific hubs via a hash of their `UserID`.
- **Connection Management (`web_conn.go`)**: The `WebConn` struct manages individual WebSocket lifecycles. It disables Nagle's algorithm (TCP NoDelay) to prioritize throughput.
- **Reliability Mechanism (`websocket_reliable.go`)**: Implements a **Circular Buffer** ("dead queue") to store recently sent messages. This allows clients to recover missed messages during brief network interruptions by providing a sequence number.
- **Routing (`websocket_router.go`)**: Dispatches incoming WebSocket actions to specific handlers and manages the initial authentication challenge.

### 3. Cluster and Discovery Services
- **Cluster Management (`cluster.go`, `cluster_handlers.go`)**: Handles inter-node communication, leader election, and distributed cache invalidation.
- **Discovery (`cluster_discovery.go`)**: Manages node registration and heartbeat signaling for high-availability setups.
- **State Sync**: Propagates user status, busy states, and session revocations across the cluster.

### 4. Configuration and Licensing
- **Reactive Configuration (`config.go`)**: Implements a listener pattern where components register to receive updates when settings change. It handles sanitization of sensitive data before exposing config to the client.
- **License Management (`license.go`)**: Manages the lifecycle of enterprise licenses, including validation, persistence, and triggering job restarts when a license is added or removed.

### 5. Search Engine Integration (`searchengine.go`)
- Manages the lifecycle of the Elasticsearch engine.
- Implements reactive behavior: automatically starts/stops indexing based on configuration changes or license state.

### 6. System State and Diagnostics
- **Busy State (`busy.go`)**: An atomic-based state manager that can disable non-critical services during high load.
- **Support Packet (`support_packet.go`)**: A facade that aggregates system metadata (YAML), runtime profiles (CPU/Heap/Goroutine), and logs into a diagnostic archive.
- **Goroutine Tracking (`goroutines.go`)**: Provides a wrapper for spawning goroutines with atomic counters to ensure all background tasks complete before the service shuts down.

---

## Module Organization and Patterns

| Pattern | Evidence in Code |
| :--- | :--- |
| **Observer / Listener** | `AddConfigListener`, `AddClusterLeaderChangedListener`, `licenseListener` in `searchengine.go`. |
| **Sharding** | `GetHubForUserId` hashes UserIDs to distribute connections across multiple Hubs. |
| **Circular Buffer** | `deadQueue` in `web_conn.go` for lossless WebSocket reconnection. |
| **Functional Options** | `New` function in `service.go` accepting `...Option`. |
| **Layered Store** | Initialization logic in `service.go` wrapping `sqlstore` with `retrylayer`, `searchlayer`, etc. |
| **Atomic State** | `IsBusy` check in `busy.go` and `IsLeader` in `cluster.go`. |

---

## Dependency Graph (Internal & Key External)

```mermaid
graph TD
    PS[PlatformService] --> Store[Store Layer: SQL/Retry/Search/Cache]
    PS --> Hub[Web Hub Shards]
    PS --> Cluster[Cluster Interface]
    PS --> Config[Config Store]
    
    Hub --> WebConn[WebConn]
    WebConn --> DQ[Dead Queue Circular Buffer]
    
    PS --> SE[Search Engine Broker]
    PS --> Metrics[Platform Metrics Server]
    
    subgraph External
        M[Mattermost Public Model]
        MLog[mlog]
        Gorilla[Gorilla WebSocket/Mux]
    end
    
    PS --> M
    PS --> MLog
    Hub --> Gorilla
```

---

## Key Data Structures

### `WebConn` (`web_conn.go`)
Represents a live WebSocket connection.
- `Sequence`: Incremental counter for message tracking.
- `deadQueue`: A slice of `*model.WebSocketEvent` acting as a user-space socket buffer.
- `activeChannel`: Tracks the user's current view for presence logic.

### `Hub` (`web_hub.go`)
- `register`: Channel for new connections.
- `broadcast`: Channel for outgoing events.
- `stop`: Channel for graceful shutdown.

### `ServiceConfig` (`service.go`)
- `Store`: The primary data persistence interface.
- `Cluster`: Optional interface for multi-node deployments.
- `ConfigStore`: Interface for managing settings.

---

## Entry Points and Build Configuration
- **Entry Point**: The `New` function in `service.go` is the primary constructor for the entire platform layer.
- **Metrics Entry**: `RestartMetrics` in `metrics.go` initializes the HTTP server for pprof and Prometheus-style data.
- **WebSocket Entry**: `HubRegister` in `web_hub.go` is the entry point for upgrading HTTP connections to the platform's managed WebSocket state.

## Error Handling Patterns
- **Standard Returns**: Most functions return `*model.AppError` for business logic failures.
- **Async Error Logging**: In `searchengine.go` and `web_hub.go`, errors in background listeners are logged via `mlog` but do not halt the service.
- **Aggregated Errors**: `GenerateSupportPacket` uses `multierror` to collect partial failures during diagnostic gathering.


---

## Summary

# Code Structure Documentation: `server/channels/app/platform`
