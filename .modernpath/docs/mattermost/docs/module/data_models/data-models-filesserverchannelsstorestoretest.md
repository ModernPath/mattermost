# Data Models: server/channels/store/storetest

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store/storetest`

---

This documentation describes the data models and persistence logic defined within the `server/channels/store/storetest` module. This module consists of comprehensive test suites that define the expected behavior, schemas, and constraints of the Mattermost Data Access Layer (DAL).

## Overview
The module serves as the contract for various store implementations (e.g., SQL-based stores). It defines the structure of core entities, their relationships, and the business rules governing their persistence. The data models are primarily defined in the `github.com/mattermost/mattermost/server/public/model` package and validated here through integration tests.

## Core Entities and Data Structures

### User Model
The User entity represents a system participant.
- **Key Fields**: `Id`, `Username`, `Email`, `Password`, `MFA` settings, `Locale`.
- **Notification Properties**: Includes fields like `AutoResponderMessage`.
- **Constraints**: 
    - `Username` and `Email` must be unique.
    - `AutoResponderMessage` cannot exceed the system's maximum post size.
- **Relationships**: Associated with Teams, Channels, and Groups.

### Post Model
Represents a message within a channel.
- **Key Fields**: `Id`, `RootId` (for threading), `ChannelId`, `UserId`, `Message`, `CreateAt`, `UpdateAt`, `DeleteAt`, `ReplyCount`.
- **Persistence Logic**:
    - Saving a reply increments the `ReplyCount` and updates the `UpdateAt` timestamp of the root post.
    - Saving a post updates the channel's `LastPostAt` and increments `TotalMsgCount`.
- **Metadata**: Includes `PostAcknowledgements` (`PostId`, `UserId`, `AcknowledgedAt`) and `PostReminders`.

### Channel Model
Represents a communication space (Public, Private, Direct, or Group).
- **Key Fields**: `Id`, `TeamId`, `Type`, `Name`, `DisplayName`, `Header`, `Purpose`, `LastPostAt`, `TotalMsgCount`, `Shared` (boolean).
- **ChannelMember**: Tracks the relationship between a User and a Channel, including `NotifyProps`, `LastViewedAt`, `MsgCount`, and `MentionCount`.
- **Sidebar Categories**: Users organize channels into categories: `Favorites`, `Channels`, and `Direct Messages`.

### Thread Model
Maintains metadata for conversation threads.
- **Key Fields**: `PostId` (Root ID), `ReplyCount`, `LastReplyAt`, `Participants` (list of User IDs).
- **Relationships**: Automatically created/updated when replies are posted to a root post.

### Group Model
Represents a collection of users, often synced from external sources.
- **Key Fields**: `Id`, `Name`, `DisplayName`, `Description`, `Source` (e.g., 'ldap').
- **Constraints**: `Name` must be unique and alphanumeric.
- **Relationships**: Associated with Teams and Channels for group-based access control.

### Job Model
Tracks background tasks.
- **Key Fields**: `Id`, `Type`, `Status`, `CreateAt`, `StartAt`, `LastActivityAt`, `Data` (JSON payload).
- **Persistence Pattern**: Uses optimistic locking for status updates.

### Session Model
Represents an active user authentication session.
- **Key Fields**: `Id`, `Token`, `UserId`, `DeviceId`, `ExpiresAt`, `LastActivityAt`, `Props` (OS, Browser).
- **Relationships**: Linked to `UserAccessToken`. Deleting a token invalidates the session.

### Shared Channel Model
Supports cross-cluster channel sharing.
- **Key Fields**: `ChannelId`, `TeamId`, `Home` (boolean), `ReadOnly`.
- **Remote Metadata**: Tracks `RemoteClusterId`, user synchronization states, and attachment metadata.

### Bot Model
Represents a bot user account.
- **Key Fields**: `UserId`, `Username`, `Description`, `OwnerId`, `LastIconUpdate`, `DeleteAt`.

### Property Field Model
Defines dynamic metadata fields.
- **Key Fields**: `Id`, `GroupID`, `Name`, `Type` (e.g., text, multiselect), `Attrs`.
- **Constraints**: `Name` must be unique within a `GroupID`.

## Entity Relationships (ERD)

```mermaid
erDiagram
    USER ||--o{ TEAM_MEMBER : belongs_to
    USER ||--o{ CHANNEL_MEMBER : belongs_to
    USER ||--o{ SESSION : has
    USER ||--o{ POST : creates
    TEAM ||--o{ CHANNEL : contains
    TEAM ||--o{ TEAM_MEMBER : has
    CHANNEL ||--o{ CHANNEL_MEMBER : has
    CHANNEL ||--o{ POST : contains
    POST ||--o{ POST_ACKNOWLEDGEMENT : has
    POST ||--o{ THREAD : is_root_of
    THREAD ||--o{ USER : participants
    GROUP ||--o{ USER : contains
    GROUP ||--o{ TEAM : associated_with
    GROUP ||--o{ CHANNEL : associated_with
    USER_ACCESS_TOKEN ||--|| SESSION : links_to
    BOT ||--|| USER : is_a
```

## Data Validation and Constraints

| Entity | Rule | Type |
| :--- | :--- | :--- |
| **User** | Emails and Usernames must be unique. | Uniqueness |
| **User** | Team size limits (e.g., 50) must be enforced. | Constraint |
| **Group** | Names must only contain valid alphanumeric characters. | Validation |
| **Post** | `Save` cannot update an existing post (strictly for creation). | Workflow |
| **Job** | `SaveOnce` ensures uniqueness based on Job Type. | Concurrency |
| **Role** | Role names must be unique. | Uniqueness |
| **LinkMetadata** | Unique by combination of `URL` and `Timestamp`. | Composite Key |
| **PropertyField** | Must have a valid `GroupID` and `Name`. | Validation |

## Persistence Patterns

### Soft Deletion
Several entities implement a soft-delete pattern where a `DeleteAt` timestamp is set rather than removing the row:
- **Roles**: Marked as deleted; standard queries exclude them.
- **Bots**: Supports `IncludeDeleted` filters in retrieval.
- **Channels**: Can be restored after deletion.

### History Tracking
- **ChannelMemberHistory**: Logs `Join` and `Leave` events with timestamps to reconstruct channel membership at any point in time.

### Status Management
- **User Status**: Tracks `Online`, `Away`, `DND`, and `Offline`.
- **DND Expiration**: Logic exists to automatically revert `DND` status to the previous state after `DNDEndTime` is reached.

### Optimistic Locking
- **Jobs**: Status updates use optimistic locking to prevent race conditions during concurrent execution.

## Caching and Indexing Considerations
- **LinkMetadata**: Uses a hashing strategy for URLs to identify metadata entries, with explicit collision handling for different URLs producing the same hash.
- **Compliance**: Supports cursor-based pagination for large-scale message exports.
- **Search Indexing**: Channels and Posts support batch retrieval specifically optimized for search indexing.

## Data Migration and Synchronization
- **Shared Channels**: Manages synchronization states for users and attachments between local and remote clusters.
- **Sidebar Categories**: Automatically created (`Favorites`, `Channels`, `Direct Messages`) when a user joins a team. Not determined from available code if these are migrated from legacy preferences.


---

## Summary

This documentation describes the data models and persistence logic defined within the `server/channels/store/storetest` module. This module consists of comprehensive test suites that define the expected behavior, schemas, and constraints of the Mattermost Data Access Layer (DAL).
