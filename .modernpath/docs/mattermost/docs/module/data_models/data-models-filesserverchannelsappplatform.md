# Data Models: server/channels/app/platform

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/platform`

---

This documentation provides an overview of the data models, structures, and persistence strategies within the `server/channels/app/platform` module.

## Overview
The Platform module serves as the central orchestration layer for the Mattermost server. From a data perspective, it manages the lifecycle of core system entities including sessions, user statuses, enterprise licenses, and real-time WebSocket connection states. It implements a layered storage approach, utilizing a primary SQL store, a multi-tiered caching layer (local and cluster-wide), and an Elasticsearch engine for search indexing.

## Core Data Structures

### Platform Service Configuration
Defined in `service.go` and `config.go`, these structures govern the initialization and behavior of the platform services.

*   **`ServiceConfig` (struct)**: The primary initialization container.
    *   `Store`: Reference to the underlying data store.
    *   `Cluster`: Optional interface for inter-node communication.
*   **`Option` (type)**: A functional option type used for configuring the `PlatformService`.

### Session & Authentication
Managed in `session.go` and `session_test.go`, these structures handle user access and persistence.

*   **`JWTClaims` (struct)**: Custom claims used for license renewal and validation.
*   **Session Persistence**: Sessions are stored in a dedicated Session Store and cached.
    *   **Attributes**: Includes `Token`, `UserId`, `Roles`, `IsGuest`, and expiration timestamps.
    *   **Validation**: Expiration is calculated based on `SessionCacheInMinutes` and `ExtendSessionLengthWithActivity` settings.

### Real-time & WebSocket State
The module maintains complex in-memory structures to handle high-concurrency real-time messaging, defined in `web_hub.go`, `web_conn.go`, and `websocket_reliable.go`.

*   **`Hub` (struct)**: Central manager for WebSocket connections, sharded by `UserId`.
    *   Contains channels for `register`, `unregister`, `broadcast`, and `direct messages`.
*   **`WebConn` (struct)**: Represents an active WebSocket connection.
    *   `UserId`: Associated user.
    *   `SessionId`: Associated session.
    *   `deadQueue`: A circular buffer (`[]*model.WebSocketEvent`) used for lossless reconnection.
*   **`WSQueues` (struct)**: Used for reliable message delivery.
    *   `ActiveQ`: Current pending messages.
    *   `DeadQ`: Buffered messages for recovery.
    *   `ReuseCount`: Counter for connection recycling.
*   **`ActiveQueueItem` (struct)**:
    *   `Data`: JSON buffer of the message.
    *   `Type`: Indicates if the message is an `Event` or `Response`.

### System State & Diagnostics
Structures for managing server availability and troubleshooting, defined in `busy.go` and `support_packet.go`.

*   **`Busy` (struct)**: Manages the "Server Busy" state.
    *   `Expires`: `time.Time` timestamp for automatic state clearing.
    *   `ClusterInterface`: Used for propagating busy state across nodes.
*   **`SupportPacketDiagnostics` (struct)**: Aggregates system metadata for export.
    *   Includes sections for `License`, `Server`, `Database`, `Cluster`, `LDAP`, `SAML`, and `Elasticsearch`.

## Persistence & Caching Strategies

### Database Schemas
While the specific SQL migration files are not present in this module, the code explicitly references the following stores:
*   **Session Store**: Persists user session tokens and metadata.
*   **Status Store**: Persists user presence (Online, Away, DND, Offline).
*   **OAuth Store**: Manages OAuth access data and tokens.
*   **Plugin Store**: Handles key-value pairs for plugin data, including support for legacy hashed keys.

### Caching Layers
The module employs a "Cache-Aside" pattern and multi-node invalidation:
*   **Local Cache**: Uses `platform/services/cache` for high-speed access to sessions and statuses.
*   **Cluster Invalidation**: When data is modified (e.g., `InvalidateCacheForUser`), a cluster message is broadcast to all nodes to purge their local caches.
*   **Session Cache**: Controlled by `SessionCacheInMinutes`.
*   **Status Cache**: Controlled by the `EnableUserStatuses` configuration; if disabled, statuses are not persisted or cached.

## Entity Relationships (ERD)

The following diagram illustrates the relationships between core platform entities as defined in the Go structures.

```mermaid
erDiagram
    PLATFORM_SERVICE ||--o{ HUB : "manages (sharded)"
    HUB ||--o{ WEB_CONN : "contains"
    WEB_CONN ||--|| SESSION : "authenticated_by"
    WEB_CONN ||--|| DEAD_QUEUE : "maintains"
    SESSION ||--|| USER : "belongs_to"
    USER ||--|| STATUS : "has"
    DEAD_QUEUE ||--o{ WEB_SOCKET_EVENT : "buffers"
    PLATFORM_SERVICE ||--|| BUSY_STATE : "tracks"
    PLATFORM_SERVICE ||--|| LICENSE : "validates"
```

## Data Validation Rules

| Entity | Rule Location | Validation Logic |
| :--- | :--- | :--- |
| **License** | `license.go` | Trial licenses cannot be restarted unless sanctioned; Expired licenses cannot be saved. |
| **Busy State** | `busy.go` | Minimum busy duration is 1 second. |
| **WebSocket** | `websocket_router.go` | Requests must have a non-empty `Action` and `Seq` > 0. |
| **Session** | `session.go` | `Token` field is explicitly cleared before saving to the store. |
| **User Status** | `status.go` | Manual statuses (e.g., DND) take precedence over automatic updates. |
| **DND End Time** | `status.go` | Timestamps are truncated to the minute (seconds removed). |

## Performance Considerations
*   **Hub Sharding**: Hubs are sharded based on CPU count to minimize lock contention during message broadcasting.
*   **Atomic Operations**: Used in `WebConn` and `Busy` structs for thread-safe access to expiration timestamps and state flags without mutex overhead.
*   **Thundering Herd Protection**: `IsFirstUserAccount` implementation includes logic to prevent concurrent database checks from overwhelming the store during initial setup.
*   **TCP Optimization**: `NewWebConn` explicitly disables `TCP NoDelay` (Nagle's algorithm) to prioritize throughput for the WebSocket stream.


---

## Summary

This documentation provides an overview of the data models, structures, and persistence strategies within the `server/channels/app/platform` module.
