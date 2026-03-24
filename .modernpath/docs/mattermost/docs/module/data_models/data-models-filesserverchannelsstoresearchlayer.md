# Data Models: server/channels/store/searchlayer

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store/searchlayer`

---

This documentation describes the data structures and persistence logic within the `server/channels/store/searchlayer` module. This module implements a decorator pattern over the standard Data Access Layer (DAL) to synchronize relational database entities with external search engines.

## Overview

The Search Layer acts as a proxy between the application logic and the underlying SQL storage. Its primary responsibility is to ensure that data modifications (saves, updates, deletions) are reflected in active search engines (e.g., Elasticsearch, OpenSearch) and to route search queries to these engines when enabled.

## Core Data Structures

The module is centered around the `SearchStore` struct, which aggregates several specialized sub-stores.

### SearchStore
Defined in `layer.go`, this is the primary entry point for the search-aware data layer.
- **Base Store**: A reference to the underlying `store.Store`.
- **Search Engine Broker**: Manages connections to active search engines.
- **Sub-stores**:
    - `SearchUserStore`
    - `SearchTeamStore`
    - `SearchChannelStore`
    - `SearchPostStore`
    - `SearchFileInfoStore`
- **Configuration**: An atomic pointer to `model.Config` for thread-safe configuration updates.

### Sub-Store Entities
The following structures are defined as decorators for their respective SQL store counterparts:

| Struct Name | Purpose |
| :--- | :--- |
| `SearchFileInfoStore` | Manages indexing for `model.FileInfo` metadata and content. |
| `SearchChannelStore` | Synchronizes `model.Channel` and `model.ChannelMember` data. |
| `SearchPostStore` | Synchronizes `model.Post` data; handles search fallbacks. |
| `SearchTeamStore` | Intercepts `model.TeamMember` changes to trigger user/channel re-indexing. |
| `SearchUserStore` | Manages `model.User` indexing and permission-aware user search. |

## Persistence & Indexing Logic

The module does not define database schemas directly (these are handled by the underlying SQL store) but defines the logic for how data is persisted into search indices.

### Indexing Constraints and Rules
- **Post Indexing**:
    - Posts of type "burn on read" are explicitly excluded from indexing (`post_layer.go`).
    - Indexing a post requires fetching channel context to include the `TeamId`.
- **File Indexing**:
    - Files are only indexed if they are associated with a `PostId` or have a specific `CreatorId` (specifically `BookmarkFileOwner`) (`file_info_layer.go`).
- **Channel Indexing**:
    - Only "Open" channels are deleted from the search index; private channels are managed via membership.
    - Private channels require a list of `UserIDs` to be indexed to enforce access control (`channel_layer.go`).
- **User Indexing**:
    - Users are indexed along with their associated `TeamIDs` and `ChannelIDs` to provide context for search results (`layer.go`).

### Data Synchronization Patterns
- **Type Change Triggers**: If a channel type changes (e.g., Public to Private), the system triggers a bulk re-index of all posts within that channel to update their `channel_type` metadata (`channel_layer.go`).
- **Membership Triggers**: Adding or removing a member from a team or channel triggers re-indexing of both the user and the associated channels to maintain search permission accuracy (`team_layer.go`, `channel_layer.go`).
- **Execution Mode**: Indexing operations run either synchronously or asynchronously based on the `IsIndexingSync` configuration flag (`layer.go`).

## Relationships

The Search Layer maintains implicit relationships between entities to facilitate context-aware searching.

```mermaid
erDiagram
    POST ||--o{ FILE_INFO : "associated via PostId"
    CHANNEL ||--o{ POST : "contains"
    USER ||--o{ CHANNEL_MEMBER : "belongs to"
    CHANNEL ||--o{ CHANNEL_MEMBER : "has"
    USER ||--o{ TEAM_MEMBER : "belongs to"
    TEAM ||--o{ TEAM_MEMBER : "has"
    USER ||--o{ FILE_INFO : "creates (BookmarkFileOwner)"
```

- **Post to File**: Files are indexed based on their association with a `PostId`.
- **User to Team/Channel**: User search results are filtered based on the `TeamIDs` and `ChannelIDs` the user belongs to, which are stored in the search index.
- **Channel to Post**: Post metadata in the search engine includes the `ChannelType` and `TeamId` from the parent channel.

## Data Validation and Sanitization

The module includes specific utilities for preparing data for search:

- **Search Term Sanitization**: The `sanitizeSearchTerm` function in `utils.go` removes leading `@` characters from search strings to normalize username/mention searches.
- **Search Authorization**: The `SearchUserStore.getListOfAllowedChannels` function calculates a list of searchable channels for a user based on view restrictions and team memberships before executing a search.

## Caching and Performance

- **Fallback Mechanism**: Most search operations (Posts, Users, Channels, Files) implement a fallback pattern. If the search engine is disabled or fails, the system falls back to a standard SQL database search.
- **Atomic Config**: Configuration is managed via `sync/atomic` to allow concurrent updates without locking the entire store during configuration changes (`layer.go`, `layer_test.go`).
- **Master DB Context**: When indexing channels for a team, the system uses a master database context to fetch members, avoiding potential replica lag issues (`layer.go`).


---

## Summary

This documentation describes the data structures and persistence logic within the `server/channels/store/searchlayer` module. This module implements a decorator pattern over the standard Data Access Layer (DAL) to synchronize relational database entities with external search engines.
