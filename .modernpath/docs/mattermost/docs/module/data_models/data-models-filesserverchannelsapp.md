# Data Models: server/channels/app

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app`

---

This documentation provides an overview of the data models, structures, and persistence logic within the `server/channels/app` module, based on the provided file analysis.

## Core Entities and Data Structures

The module defines and interacts with several key entities and structures that manage the state of the Channels subsystem.

### Post and Messaging Data
*   **Post**: The central entity for communication. The system implements a deduplication mechanism for post creation using a **PendingPostID** cache to ensure idempotency.
*   **PostAcknowledgement**: Represents a user's acknowledgement of a specific post.
    *   *Constraints*: Can only be deleted within 5 minutes of creation. Cannot be created/deleted for posts in archived channels.
*   **ScheduledPost**: Represents a post intended for future delivery.
    *   *Attributes*: Includes error codes (e.g., `ScheduledPostErrorCodeChannelNotFound`) to track delivery failures.
*   **PersistentNotification**: A record tracking posts that require repeated delivery until resolved.
    *   *Logic*: Tracked via state in the data store; includes intervals and max delivery counts.
*   **ReactionImportData**: A type alias for `imports.ReactionImportData`, used during bulk data ingestion.

### Session and Authentication
*   **model.Session**: Represents an active user session.
    *   *Constraints*: Limited to 500 active sessions per user (`maxSessionsLimit`).
    *   *Persistence*: Managed via a platform layer with support for idle timeouts (except for OAuth, mobile, or user access tokens).
*   **pushJWTClaims**: A struct defining the JWT payload used for signing and verifying push notifications.

### Shared Channels and Remote Clusters
*   **model.RemoteCluster**: Represents a connection to an external Mattermost instance.
    *   *Fields*: `RemoteId`, `SiteURL`, `LastGlobalUserSyncAt` (cursor for synchronization).
*   **model.SharedChannel**: Represents a channel shared across multiple clusters.
*   **model.SharedChannelRemote**: Defines the relationship between a `SharedChannel` and a `RemoteCluster`.

### Content Flagging
The system uses a property-based storage model for content flagging rather than dedicated tables for every attribute.
*   **Group ID**: Used for storing flagging properties.
*   **Property Keys**: `POST_PROP_KEY_FLAGGED_POST_ID` is used to link flagged content.
*   **Constraints**:
    *   `CONTENT_FLAGGING_MAX_PROPERTY_FIELDS`: Limits the number of fields.
    *   `CONTENT_FLAGGING_MAX_PROPERTY_VALUES`: Limits the number of stored values.

### Integrations and Actions
*   **model.PostActionCookie**: Stores state for integration actions when the original post context might be unavailable.
*   **model.PostActionIntegrationRequest**: The payload sent to external integration URLs.
*   **model.PostActionIntegrationResponse**: The expected data structure returned by an integration.

## Data Relationships

Based on the synchronization and management logic, the following relationships are explicitly defined:

```mermaid
erDiagram
    USER ||--o{ SESSION : "has"
    USER ||--o{ POST : "creates"
    POST ||--o{ POST_ACKNOWLEDGEMENT : "receives"
    POST ||--o{ PERSISTENT_NOTIFICATION : "triggers"
    SHARED_CHANNEL ||--o{ SHARED_CHANNEL_REMOTE : "maps to"
    REMOTE_CLUSTER ||--o{ SHARED_CHANNEL_REMOTE : "maps to"
    TEAM ||--o{ CHANNEL : "contains"
    CHANNEL ||--o{ POST : "contains"
```

## Data Validation Rules and Constraints

### Persistence Constraints
*   **Post Deduplication**: Uses a cache (`PendingPostIDsCacheSize`) with a specific TTL (`pendingPostIDsCacheTTL`) to prevent duplicate post entries.
*   **Session Limits**: Hard limit of 500 sessions per user; oldest sessions are revoked when the limit is exceeded.
*   **Team Archiving**: When product limits are reached, the oldest teams (by `CreateAt`) are archived and soft-deleted.
*   **Channel Integrity**: Operations like posting, acknowledging, or flagging are prohibited if the channel is archived (`DeleteAt > 0`).

### Import/Export Validation
*   **Import Versioning**: Bulk import files must be Version 1.
*   **Post Batching**: During import, posts are batched at a threshold of 1000 (`importMultiplePostsThreshold`).

### Notification Logic
*   **Push Notifications**: Content display is determined by `notificationType` (e.g., `clear`, `message`, `update_badge`) and channel type (Direct vs. Group).
*   **Persistent Notifications**: Sent only if the time since the last notification exceeds `PersistentNotificationIntervalMinutes` and the count is below `PersistentNotificationMaxCount`.

## Caching Strategies

The module employs several caching mechanisms to optimize data access and ensure consistency:
*   **Session Cache**: Stores active sessions to reduce database lookups; includes cluster-wide invalidation logic.
*   **Pending Post ID Cache**: An LRU cache used during post creation to handle client retries and prevent duplicate posts.
*   **Role/Scheme Caches**: Cleared when team schemes or roles are updated to ensure permission changes propagate.
*   **Plugin Environment**: Managed via a singleton-like structure within the `Channels` and `Server` structs to coordinate plugin state.

## System State Containers

*   **Server Struct**: The primary container aggregating `PlatformService`, `UserService`, `TeamService`, and `JobServer`.
*   **Channels Struct**: Aggregates stateful components including `PluginEnvironment`, `FileStore`, `ImageProxy`, and configuration listeners.
*   **PushNotificationsHub**: Manages the asynchronous queue and semaphore for dispatching push notification data.


---

## Summary

This documentation provides an overview of the data models, structures, and persistence logic within the `server/channels/app` module, based on the provided file analysis.
