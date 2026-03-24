# Data Models: server/channels/store/searchtest

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store/searchtest`

---

This documentation describes the data models and persistence structures evidenced in the `server/channels/store/searchtest` module. This module primarily defines test fixtures and validation logic for the search capabilities of the Data Access Layer.

## Overview

The `searchtest` module provides a standardized framework for testing search functionality across multiple entities: **Posts**, **Users**, **Channels**, and **FileInfos**. It validates how these entities are indexed, filtered, and retrieved using different search backends (primarily Postgres and Elasticsearch).

## Entity Definitions

Based on the `SearchTestHelper` and the various `_layer.go` files, the following entities and attributes are explicitly used in the search persistence layer:

### Post
The central entity for messaging search.
- **Attributes**:
    - `Message`: The text content indexed for full-text search.
    - `ChannelId`: Reference to the containing channel.
    - `UserId`: Reference to the author.
    - `CreateAt`: Timestamp used for chronological sorting and filtering.
    - `DeleteAt`: Used to determine if a post (and its associated files) should be excluded from active search results.
    - `Hashtags`: Specific field for indexing and searching metadata tags.

### User
Represents participants in the system, with specific focus on autocomplete and directory search.
- **Attributes**:
    - `Username`: Primary identifier, supports special characters (dots, hyphens, underscores).
    - `FirstName`, `LastName`, `Nickname`: Name fields used for multi-part name searching.
    - `Email`: Searchable attribute, often tested for exact matches or prefix matches.
    - `Roles`: Used for filtering (e.g., `system_guest`).
    - `DeleteAt`: Used to identify inactive users.

### Channel
Represents the context where posts and files reside.
- **Attributes**:
    - `Name`: The unique handle for the channel.
    - `DisplayName`: The human-readable name.
    - `Type`: Categorization (Open, Private, Direct Message (DM), Group Message (GM)).
    - `TeamId`: Reference to the parent team (not applicable for DMs/GMs).
    - `DeleteAt`: Used to identify archived or deleted channels.

### FileInfo
Metadata for files attached to posts.
- **Attributes**:
    - `PostId`: Link to the parent post (files without a `PostId` are excluded from search).
    - `CreatorId`: Reference to the user who uploaded the file.
    - `Extension`: File type (e.g., `.jpg`, `.pdf`) used for filtering.
    - `Name`: The filename, indexed for search.
    - `Content`: (Inferred) Textual content within files indexed for search.
    - `CreateAt`: Timestamp for date-range filtering.

### Bot
A specialized user entity.
- **Attributes**:
    - `UserId`: One-to-one relationship with a standard User entity.

## Relationships

The following associations are explicitly defined in the `SearchTestHelper` and validated through search queries:

- **Post to Channel**: Every searchable post belongs to a `ChannelId`.
- **Post to User**: Every post is associated with a `UserId`.
- **FileInfo to Post**: Files are linked to posts via `PostId`. The search logic explicitly enforces that files not attached to a post are omitted from results.
- **Channel to Team**: Standard channels belong to a `TeamId`.
- **User to Channel/Team**: Users are linked via membership logic (InChannel vs. OutOfChannel) which restricts search visibility.
- **Bot to User**: A Bot entity is linked to a specific User record.

```mermaid
erDiagram
    TEAM ||--o{ CHANNEL : contains
    CHANNEL ||--o{ POST : contains
    USER ||--o{ POST : creates
    POST ||--o{ FILE_INFO : attaches
    USER ||--o{ CHANNEL : member_of
    USER ||--o{ TEAM : member_of
    USER ||--|| BOT : is
```

## Data Persistence & Search Logic

### Search Engine Support
The module validates data consistency across different persistence engines:
- **Postgres**: Uses standard relational queries and potentially GIN/GIST indexes (implied by the "Postgres" specific tests).
- **Elasticsearch**: Validates advanced indexing features like tokenization and analyzers.

### Linguistic Constraints
The data layer supports specific morphological analysis for CJK languages via specialized analyzers:
- **Korean**: `nori` analyzer (supports morphological segmentation).
- **Japanese**: `kuromoji` analyzer (supports conjugation matching, e.g., matching "食べました" when searching "食べる").
- **Chinese**: `smartcn` analyzer.

### Search Patterns & Constraints
- **Boolean Operators**: Supports `AND` and `OR` logic for complex queries.
- **Wildcards**: Supports trailing wildcards (e.g., `term*`). Preceding wildcards (e.g., `*term`) are explicitly noted as **not supported**.
- **Exact Match**: Enclosed in double quotes (`"phrase"`).
- **Exclusion**: Supports excluding terms using the `-` operator.
- **Case Sensitivity**: Channel and User searches are explicitly defined as **case-insensitive**.
- **Special Characters**: The persistence layer is tested to preserve and index dots (`.`), underscores (`_`), and hyphens (`-`) within usernames and channel names.

## Data Validation Rules

- **File Search Visibility**: Files must have a valid `PostId` and the parent post must not be deleted (`DeleteAt == 0`) to appear in search results.
- **Channel Restrictions**: Autocomplete and search results must honor channel-specific view restrictions (users only see channels they have access to).
- **Date Filtering**: The store supports three specific date-based filters for `FileInfo`:
    - `on`: Matches a specific calendar day.
    - `before`: Matches dates prior to a timestamp.
    - `after`: Matches dates subsequent to a timestamp.
- **Empty Terms**: 
    - For Users: An empty search term in a channel context returns all users split into `InChannel` and `OutOfChannel`.
    - For Channels: An empty term returns all channels the user has access to.

## Data Structures

The module utilizes internal structures to define test cases:

- **`searchTest` (struct)**:
    - `Name`: String identifier for the test.
    - `Fn`: The function executing the search logic.
    - `Tags`: Slice of strings (e.g., `"postgres"`, `"elasticsearch"`) determining engine compatibility.
    - `Skip`: Boolean to bypass specific engines.

- **`SearchTestHelper` (struct)**:
    - Manages the lifecycle of test data.
    - Contains references to `Team`, `User`, `Channel`, and `Post` objects created during setup for cleanup and assertion.


---

## Summary

This documentation describes the data models and persistence structures evidenced in the `server/channels/store/searchtest` module. This module primarily defines test fixtures and validation logic for the search capabilities of the Data Access Layer.
