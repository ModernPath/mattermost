# Data Models: server/channels/store/sqlstore

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store/sqlstore`

---

# Data Models Documentation: `server/channels/store/sqlstore`

## Overview
This module provides the SQL-based persistence layer for the Mattermost Channels subsystem. It implements the Repository pattern, utilizing concrete store implementations (e.g., `SqlUserStore`, `SqlChannelStore`) to manage the lifecycle of domain entities. The module relies on `sqlx` for database connectivity and `squirrel` for query building. It handles complex data mapping, soft deletes, optimistic locking, and schema versioning (PostgreSQL 14.0+).

## Database Tables (Explicitly Referenced)
The following database tables are explicitly referenced in the provided code analysis:

*   **Posts**: Stores message content and metadata.
*   **Users**: Stores user account details.
*   **Channels**: Stores channel configuration.
*   **Bots**: Stores bot-specific details (joined with Users).
*   **Threads**: Stores thread metadata.
*   **ThreadMemberships**: Stores user participation and following status in threads.
*   **PostsPriority**: Stores priority information for posts.
*   **Drafts**: Stores user draft messages.
*   **ChannelMembers**: Stores user membership in channels.
*   **TeamMembers**: Stores user membership in teams.
*   **Teams**: Stores team configuration.
*   **OAuthApps**: Stores OAuth application configurations.
*   **OAuthAccessData**: Stores OAuth access tokens.
*   **OAuthAuthData**: Stores OAuth authorization codes.
*   **Preferences**: Stores user preferences (used for authorized apps and sidebar migration).
*   **ScheduledPosts**: Stores posts scheduled for future delivery.
*   **FileInfo**: Stores file metadata (linked to bookmarks).
*   **SidebarChannels**: Stores user sidebar category associations.
*   **Jobs**: Stores background job records.
*   **ChannelMemberHistory**: Stores historical join/leave events for channel members.
*   **PropertyValues**: Stores flexible key-value properties for entities.
*   **Compliance**: (Implied by `model.Compliance`) Stores compliance export job metadata.

## Domain Entities (Models)
The following data structures from the `model` package are persisted by this module:

### Users & Authentication
*   **`model.User`**: Represents a user account. Includes fields for authentication data, roles, and notification properties.
*   **`model.Bot`**: Represents bot details (often joined with `User`).
*   **`model.Token`**: Represents system tokens (e.g., password reset, email verification).
*   **`model.OAuthApp`**: Represents an OAuth 2.0 application.
*   **`model.OAuthAccessData`**: Represents OAuth access tokens.
*   **`model.OAuthAuthData`**: Represents temporary OAuth authorization codes.

### Teams & Channels
*   **`model.Team`**: Represents a team.
*   **`model.TeamMember`**: Represents a user's membership in a team, including roles.
*   **`model.ChannelMember`**: Represents a user's membership in a channel, including roles and scheme-derived permissions.
*   **`model.ChannelBookmarkWithFileInfo`**: Represents a bookmark in a channel, potentially linked to file metadata.
*   **`model.SidebarCategoryWithChannels`**: Represents user sidebar categories (e.g., Favorites, Channels) and their contents.

### Content & Messaging
*   **`model.Post`**: Represents a message or system post.
*   **`model.Draft`**: Represents a draft message.
*   **`model.ScheduledPost`**: Represents a post scheduled for future publication.
*   **`model.Thread`**: Represents thread metadata (root post info, reply counts).
*   **`model.ThreadResponse`**: Represents a thread including participants and post data.
*   **`model.Recap`**: Represents a recap summary (structure inferred from tests).
*   **`model.RecapChannel`**: Represents channel-specific data for a recap.

### System & Configuration
*   **`model.Job`**: Represents a background job.
*   **`model.Compliance`**: Represents a compliance export job.
*   **`model.CompliancePost`**: Represents a post included in a compliance export.
*   **`model.MessageExport`**: Represents a message exported for compliance.
*   **`model.PropertyValue`**: Represents a flexible key-value property attached to an entity.
*   **`model.AccessControlPolicy`**: Represents an access control policy with versioning.
*   **`model.ProductNoticeViewState`**: Represents a user's view state of product notices.
*   **`model.ReviewerIDsSettings`**: Represents settings for content flagging reviewers.

## Internal Storage Structures (DTOs/Mappers)
The module uses internal structs to map database rows to domain models, often handling joins or specific schema requirements.

*   **`channelMember` / `channelMemberWithSchemeRoles` / `channelMemberWithTeamWithSchemeRoles`**: Internal representations for `ChannelMember` that include fields for resolving Scheme Roles (Guest, User, Admin) from both Team and Channel schemes.
*   **`teamMember` / `teamMemberWithSchemeRoles`**: Internal representations for `TeamMember` including scheme role fields.
*   **`storeAccessControlPolicy`**: Database entity representation for `AccessControlPolicy`.
*   **`accessControlPolicyV0_1`**: Intermediate struct for marshaling/unmarshaling the `Data` field of a policy.
*   **`JoinedThread`**: Data structure holding the result of a SQL query joining `Threads` and `Posts` tables.
*   **`postWithExtra`**: Embeds `model.Post` and adds `ThreadReplyCount`, `IsFollowing`, and `ThreadParticipants`.
*   **`NullableCountResult`**: Helper struct for handling nullable SQL count results.
*   **`userMembership`**: Represents a link between a user, channel, and category during sidebar migration.
*   **`sidebarCategoryForJoin`**: Embeds `SidebarCategory` with an optional `ChannelId` for join operations.
*   **`rolesInfo`**: Helper struct to hold calculated role information during DB-to-Model conversion.

## Entity Relationships (ERD)
Based on the explicit join logic and relationships defined in the code:

```mermaid
erDiagram
    USERS ||--o{ POSTS : creates
    USERS ||--o{ DRAFTS : creates
    USERS ||--o{ BOTS : "is (if bot)"
    USERS ||--o{ CHANNELMEMBERS : belongs to
    USERS ||--o{ TEAMMEMBERS : belongs to
    USERS ||--o{ THREADMEMBERSHIPS : participates in
    CHANNELS ||--o{ CHANNELMEMBERS : contains
    CHANNELS ||--o{ POSTS : contains
    CHANNELS ||--o{ DRAFTS : contains
    TEAMS ||--o{ TEAMMEMBERS : contains
    TEAMS ||--o{ CHANNELS : owns
    POSTS ||--o{ THREADS : "starts (if root)"
    POSTS ||--o{ POSTS : "replies to (RootId)"
    THREADS ||--|| POSTS : "has root"
    THREADS ||--o{ THREADMEMBERSHIPS : tracked by
    CHANNELMEMBERS ||--o{ CHANNELMEMBERHISTORY : "logs history"
    CHANNELS ||--o{ CHANNELBOOKMARKS : contains
    FILEINFO ||--o{ CHANNELBOOKMARKS : "attached to"
```

### Relationship Logic
*   **Users and Bots**: The `UserStore` constructs base queries that join `Users` with `Bots` to fetch complete profiles.
*   **Threads and Posts**: The `ThreadStore` uses a `JoinedThread` struct to efficiently query `Threads` and `Posts` together.
*   **Channel Member History**: The `ChannelMemberHistoryStore` queries `ChannelMemberHistory` joined with `Users` and `Bots`. It includes fallback logic to `ChannelMembers` if historical data is missing.
*   **Sidebar Migration**: Logic exists to migrate data from `Preferences` to `SidebarChannels` based on `ChannelMembers`.

## Data Constraints & Validation Rules

### Unique Constraints
*   **User**: Email addresses and Usernames must be unique.
*   **Team**: Team names must be unique.
*   **Drafts**: Uniquely identified by the composite key `(UserId, ChannelId, RootId)`.
*   **PropertyValue**: Upsert operations use the composite key `(GroupID, TargetID, FieldID)` where `DeleteAt = 0`.

### Soft Deletes
*   **Webhooks**: `IncomingWebhook` and `OutgoingWebhook` use a `DeleteAt` timestamp. Non-zero timestamps indicate deletion.
*   **PropertyValues**: Delete operations set the `DeleteAt` timestamp.
*   **Drafts**: Upsert operations reset `DeleteAt` to 0.

### Immutability & Versioning
*   **AccessControlPolicies**: Policies are immutable. Saving an existing policy creates a new revision (incrementing `Revision` number) and archives the old one to a history table. The policy type cannot be changed.
*   **Jobs**: Uses optimistic locking. Updates to status must match the expected current status in the database.

### Data Validation
*   **Drafts**: Cannot exceed the maximum size defined by the database column `message` (calculated as 4 bytes per rune).
*   **Posts**:
    *   "Burn on read" posts must have an `expire_at` property and no `root_id`.
    *   Join/Leave messages do not increment the channel's total message count.
*   **Users**:
    *   Auto-responder message in `NotifyProps` cannot exceed max post size.
    *   LDAP users cannot change Username or Email.
    *   OAuth users cannot change Email unless the update is "trusted".
*   **Channel Bookmarks**:
    *   A file cannot be attached if already attached to another bookmark, used in a post, or not owned by the bookmark system.
    *   A channel cannot exceed the maximum number of bookmarks allowed.

### Calculated Fields & Logic
*   **Thread Unread Status**: A thread is considered unread if the user's `LastViewed` timestamp is less than the thread's `LastReplyAt` timestamp.
*   **Channel/Team Roles**:
    *   Channel Scheme default roles take precedence over Team Scheme default roles.
    *   Explicit roles are distinguished from scheme-derived roles during mapping.
*   **Sidebar Categories**: Default categories (Favorites, Channels, DMs) are created with deterministic IDs based on User ID and Team ID to prevent duplicates.

### Data Migration Patterns
*   **Compliance**: Exports iterate through channel posts first, then direct messages. Direct messages are identified by checking if `Channels.TeamId` is empty.
*   **Channel Member History**: If data is missing before a certain timestamp, the system falls back to assuming all current `ChannelMembers` were present during the entire period.
*   **Sidebar**: Favorites are migrated from the `Preferences` table to the `SidebarChannels` table, ordered by `DisplayName` and `Name`.

### Optimistic Locking
*   **Jobs**: The `UpdateOptimistically` and `UpdateStatusOptimistically` methods ensure updates only occur if the database record's current status matches the expected status. Transitioning to `InProgress` automatically sets `StartAt`.

### Caching
*   **Explicit Caching**: Most stores contain `ClearCaches` methods, though many are currently empty implementations or placeholders.
*   **Max Size Caching**: Stores like `SqlDraftStore` and `SqlScheduledPostStore` lazily determine and cache the maximum allowed size for message fields by querying the database schema.


---

## Summary

# Data Models Documentation: `server/channels/store/sqlstore`
