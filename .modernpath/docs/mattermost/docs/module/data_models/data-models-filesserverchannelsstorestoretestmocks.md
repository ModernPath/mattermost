# Data Models: server/channels/store/storetest/mocks

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store/storetest/mocks`

---

This documentation describes the data models and structures represented by the mock implementations within the `server/channels/store/storetest/mocks` module. These mocks simulate the Data Access Layer (DAL) for the Mattermost server, providing a clear view of the system's entity relationships and persistence patterns.

## Overview

The module provides test doubles for the core storage interfaces. While these files are generated mocks, they explicitly define the data structures (primarily from the `model` package) that the system persists and retrieves. The data layer is characterized by a multi-tenant architecture (Teams/Channels) with heavy emphasis on auditability, compliance, and real-time communication metadata.

## Key Entities and Attributes

Based on the mocked interfaces, the following entities are central to the system's data model:

### Identity and Access Control
- **User**: The primary actor. Mocks include methods for tracking active counts, deactivating guests, and managing roles.
- **UserAccessToken**: Represents personal access tokens. Attributes include `Token` (string), `Id`, and `UserId`.
- **AccessControlPolicy**: Defines granular permissions. Includes fields for `ID`, `FieldID`, and active status.
- **Scheme**: Represents permission schemes with specific scopes (e.g., Team, Channel).
- **OAuthApp / AccessData / AuthData**: Structures for managing OAuth2 flows, including client IDs, refresh tokens, and authorization codes.

### Messaging and Content
- **Post**: The core unit of communication.
    - **PostList**: A collection of posts, often returned with metadata.
    - **PostPriority**: Metadata defining the importance or urgency of a post.
    - **PostAcknowledgement**: Records of users acknowledging specific posts.
    - **PostPersistentNotifications**: Tracking for notifications that require repeated delivery until acted upon.
    - **TemporaryPost**: Short-lived post data used for ephemeral interactions.
- **Thread**: Represents a conversation branch.
    - **ThreadMembership**: Tracks which users are following or have read a specific thread.
    - **ThreadResponse**: A composite model for thread data including unread counts and participant info.
- **ReadReceipt**: Maps a `UserId` and `PostId` to track message consumption.

### Files and Media
- **FileInfo**: Metadata for uploaded files, including paths and associations to posts.
- **FileForIndexing**: A specialized structure for search engine indexing.
- **UploadSession**: Tracks the state of multi-part or ongoing file uploads.
- **Emoji**: Custom emoji definitions including names and creator IDs.

### Channels and Teams
- **Team**: High-level organizational unit.
- **Channel**: Communication context within a team.
- **ChannelBookmark**: User-defined links or files pinned to a channel, including a `SortOrder`.
- **ChannelMemberHistory**: Historical records of users joining or leaving channels, used for compliance and retention.
- **SharedChannel**: Definitions for channels synchronized across different Mattermost instances.

### System and Operations
- **Audit**: Compliance logs tracking user actions.
- **Job**: Background task records including `Type`, `Status`, and `Data`.
- **System**: Key-value pairs (via `StringMap`) for server-wide configuration and state.
- **ClusterDiscovery**: Records for node discovery in high-availability environments, including `LastPingAt`.
- **RemoteCluster**: Metadata for external clusters in federated or cross-cluster setups.

## Relationships

The following relationships are explicitly evidenced by the function signatures in the mock stores:

- **One-to-Many**: 
    - `User` has many `UserAccessToken`.
    - `Post` has many `FileInfo` (via `AttachToPost`).
    - `Team` has many `Channel`.
    - `Channel` has many `ChannelBookmark`.
    - `User` has many `Audit` records.
- **Many-to-Many**:
    - `User` and `Channel` via `ChannelMemberHistory`.
    - `User` and `Thread` via `ThreadMembership`.
- **Polymorphic/Flexible**:
    - `PropertyField` and `PropertyValue` use `GroupId` and `TargetId` to associate custom attributes with various entities.

## Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--o{ USER_ACCESS_TOKEN : owns
    USER ||--o{ AUDIT : generates
    USER ||--o{ THREAD_MEMBERSHIP : participates
    TEAM ||--o{ CHANNEL : contains
    CHANNEL ||--o{ POST : contains
    CHANNEL ||--o{ CHANNEL_BOOKMARK : contains
    POST ||--o{ FILE_INFO : attaches
    POST ||--o{ POST_PRIORITY : has
    POST ||--o{ READ_RECEIPT : tracked_by
    THREAD ||--o{ POST : roots
    USER_TERMS_OF_SERVICE }|--|| TERMS_OF_SERVICE : accepts
    JOB ||--o{ SYSTEM : updates
```

## Data Persistence Patterns

### Analytics and Counting
The stores frequently implement analytics methods to provide aggregate data:
- `UserStore.AnalyticsActiveCount`: Counts active users at specific timestamps.
- `PostStore.AnalyticsPostCountsByDay`: Provides time-series data of messaging activity.
- `TeamStore.AnalyticsTeamCount`: Counts teams based on search filters.

### Retention and Cleanup
The data model supports lifecycle management through specific cleanup methods:
- `PermanentDeleteByUser`: Used in `AuditStore`, `CommandStore`, and `OAuthStore` to scrub user data.
- `DeleteOrphanedRows`: Present in `ThreadStore` and `ChannelMemberHistoryStore` to maintain referential integrity.
- `DeleteExpired`: Used in `TokenStore` and `PostPersistentNotificationStore` to remove stale data.

### Caching Strategies
Several stores explicitly include `ClearCaches` or `allowFromCache` parameters, indicating an underlying caching layer (likely Redis or in-memory) for:
- `FileInfoStore`
- `UserStore`
- `EmojiStore`
- `TeamStore`
- `TermsOfServiceStore`

### Soft vs. Hard Deletion
The interfaces distinguish between:
- **Soft Delete**: Methods like `PostStore.Delete` often involve timestamps (e.g., `Delete(postId string, time int64)`).
- **Permanent/Hard Delete**: Explicitly named methods like `PermanentDeleteByTeam` or `PermanentDeleteAll` in `SchemeStore`.

## Data Validation Rules
While logic is limited in mocks, the following validation patterns are visible:
- **Uniqueness**: `ChannelBookmarkStore.ErrorIfBookmarkFileInfoAlreadyAttached` suggests a constraint where a file can only be bookmarked once per channel.
- **Integrity**: `FileInfoStore.AttachToPost` requires valid `PostId`, `ChannelId`, and `CreatorId`.
- **Temporal Constraints**: `DesktopTokensStore.GetUserId` validates tokens against creation time and expiry. Noted in `TokenStore.ConsumeOnce` which enforces single-use logic.


---

## Summary

This documentation describes the data models and structures represented by the mock implementations within the `server/channels/store/storetest/mocks` module. These mocks simulate the Data Access Layer (DAL) for the Mattermost server, providing a clear view of the system's entity relationships and persistence patterns.
