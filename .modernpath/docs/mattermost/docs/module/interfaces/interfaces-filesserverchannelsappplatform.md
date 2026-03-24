# Interfaces: server/channels/app/platform

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/platform`

---

This documentation describes the external and inter-component interfaces for the `Platform Service` module, focusing on APIs, protocols, and integration points.

## WebSocket Protocol & Real-Time Communication

The module manages real-time bidirectional communication through a sharded WebSocket architecture.

### WebSocket Connection Management (`web_conn.go`, `web_hub.go`)
*   **Sharding Strategy:** Connections are distributed across multiple `Hub` instances. The number of hubs equals the CPU count. Users are routed to specific hubs based on a hash of their `UserID`.
*   **Connection Initialization:** 
    *   **TCP Optimization:** Disables Nagle's algorithm (`TCP NoDelay` is set to false) to prioritize throughput.
    *   **Reconnection (Lossless):** Implements a "dead queue" mechanism (circular buffer) to store missed messages. Clients can reconnect using a `ConnectionID` and `Sequence Number` to retrieve missed events.
*   **Lifecycle Events:**
    *   `HubRegister`: Adds a connection to a hub.
    *   `HubUnregister`: Removes a connection.
    *   `CheckWebConn`: Validates connection status, specifically handling High Availability (HA) clusters by querying other nodes for message queues.

### WebSocket Routing (`websocket_router.go`)
Incoming messages are dispatched based on an `action` field.
*   **Required Fields:** `action` (string) and `seq` (integer > 0).
*   **System Actions:**
    *   `authentication_challenge`: Used for initial connection authentication.
    *   Presence indicators: Managed directly by the router.
*   **Error Handling:** Errors are returned as structured `AppError` objects over the WebSocket. 4xx errors are logged as Debug, while 5xx are logged as Error.

### Event Broadcasting (`status.go`, `shared_channel_notifier.go`)
*   **Status Updates:** Broadcasts user state changes (`online`, `away`, `dnd`, `offline`). Suppression occurs if the server is in a "Busy" state.
*   **Shared Channels:** Intercepts events like `WebsocketEventPosted` to trigger synchronization with remote clusters via the `SharedChannelService`.

## HTTP API Endpoints (Metrics & Diagnostics)

The module exposes a dedicated HTTP server for system observability and troubleshooting.

### Metrics Server (`metrics.go`)
A separate listener (configured via `MetricsSettings`) provides the following:
*   **Root Path (`/`):** Returns a landing page with links to profiling tools.
*   **Profiling (`/debug/pprof/`):** Standard Go pprof endpoints for CPU, heap, and goroutine analysis.
*   **Plugin Metrics Proxy (`/plugins/{plugin_id}/metrics`):** Proxies requests to specific plugin metrics handlers. Returns `501 Not Implemented` if the plugin environment is inactive.

### Support Packet Generation (`support_packet.go`)
Provides a programmatic interface to aggregate system state into a diagnostic bundle:
*   **`diagnostics.yaml`:** System metadata (License, Server, Database, Cluster, LDAP, SAML, Elasticsearch).
*   **`sanitized_config.json`:** Current configuration with sensitive secrets removed.
*   **Profiles:** Captures `cpu.prof`, `heap.prof`, and goroutine stack traces.

## Inter-Node Cluster Protocol (`cluster.go`, `cluster_discovery.go`)

Communication between server nodes in a High Availability deployment is handled via the `einterfaces.ClusterInterface`.

*   **Leader Election:** Logic determines the cluster leader based on license and configuration.
*   **Event Propagation:**
    *   `PublishWebSocketEvent`: Broadcasts events to all nodes or a specific `TargetId`.
    *   `PublishPluginClusterEvent`: Sends plugin-specific messages across the cluster.
*   **State Synchronization:**
    *   **Cache Invalidation:** Synchronizes invalidation for users, channels, and webhooks across nodes.
    *   **Session Management:** Propagates session revocations.
    *   **Busy State:** Synchronizes the "Server Busy" flag and its expiry timestamp.
*   **Discovery:** `ClusterDiscoveryService` manages node registration and heartbeat signaling.

## External Service Integrations

### Search Engine Integration (`searchengine.go`)
*   **Elasticsearch:** Manages the lifecycle and connection credentials (URL, Username, Password, Sniffing).
*   **Reactive Configuration:** Automatically restarts or stops the engine based on configuration changes or license updates (e.g., stopping when an enterprise license is removed).

### Feature Flags (`feature_flags.go`)
*   **External Management:** Synchronizes with an external service (e.g., Split.io) using a `SplitKey`.
*   **Sync Logic:** Periodically polls for updates and persists changes to the local configuration if the current node is the cluster leader.

### Shared Channels (`shared_channel_notifier.go`)
*   **Remote Synchronization:** Communicates with the `SharedChannelService` to propagate content and invitations to remote clusters.
*   **Auto-Sharing:** Automatically invites remote clusters to Direct or Group Messages if `AutoShareDMs` is enabled.

## Authentication & Session Interfaces (`session.go`, `license.go`)

### Session Management
*   **Persistence:** `CreateSession`, `GetSessionContext`, and `RevokeSession` interface with the data store.
*   **OAuth Integration:** Handles revocation of OAuth access tokens.
*   **Caching:** Uses a cache-aside pattern with `SessionCacheInMinutes` for performance.

### License Management
*   **Validation:** Validates JWT-based enterprise licenses.
*   **Precedence:** Environment variable `MM_LICENSE` takes precedence over database or disk-based licenses.
*   **Enforcement:** Restricts features based on user seat limits (Total Users minus Single-Channel Guests).

## Error Handling & Status Codes
*   **Standard Format:** Uses `model.AppError` for application-level failures, including an HTTP status code and a translation ID.
*   **Aggregated Errors:** `GenerateSupportPacket` uses `multierror` to report multiple failures during diagnostic collection without halting the process.


---

## Summary

This documentation describes the external and inter-component interfaces for the `Platform Service` module, focusing on APIs, protocols, and integration points.
