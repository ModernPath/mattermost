# Data Models: server/enterprise/elasticsearch/common

**Tier:** module
**Angle:** data_models
**Target:** `server/enterprise/elasticsearch/common`

---

# Data Models Documentation: `server/enterprise/elasticsearch/common`

This documentation describes the data structures, search engine schemas, and persistence logic used for the Enterprise Elasticsearch/OpenSearch integration within Mattermost.

## Overview
The `elasticsearch/common` module defines the search-optimized data models (Search Documents) and the corresponding Elasticsearch index templates. It facilitates the transformation of standard Mattermost domain models (Posts, Users, Channels, Files) into structures optimized for full-text search, autocomplete, and multilingual analysis.

## Search Document Models
These structures represent the data as it is stored within Elasticsearch/OpenSearch indices.

### `ESPost`
Represents a Post document optimized for search.
- **Message**: The primary text content of the post.
- **Metadata**: Includes standard post fields (ChannelId, UserId, CreateAt, etc.).
- **Hashtags**: Extracted and normalized hashtags for filtered searching.
- **URLs**: A list of valid HTTP/HTTPS URLs extracted from the message content.
- **Attachments**: A flattened string containing concatenated text from post attachments (titles, pretexts, fallbacks, author names, and field values).
- **Type**: Defaults to "default" if not specified.

### `ESFile`
Represents a File document for search.
- **Content**: The searchable content of the file.
- **Filename**: The original filename.
- **Tokenized Filename**: A version of the filename where hyphens and dots are replaced by spaces to improve search matching.

### `ESChannel`
Represents a Channel document, primarily used for autocomplete.
- **MemberIds**: A list of user IDs belonging to the channel.
- **Suggestions**: Name suggestions generated for autocomplete functionality.

### `ESUser`
Represents a User document, primarily used for autocomplete and directory search.
- **Roles**: User permissions and roles.
- **Suggestions**: Lists of strings derived from username, nickname, and full name to support type-ahead lookups.

---

## Index Templates & Schemas
The module defines the structural configuration for Elasticsearch indices via `putindextemplate.Request` objects.

### Index Mappings and Analyzers
- **Analyzers**: Supports language-specific analysis for Korean (Nori), Japanese (Kuromoji), and Chinese (SmartCN).
- **Normalizers**: A custom `mm_hashtag` normalizer is used for hashtags (lowercase + ICU normalization).
- **Char Filters**: Pattern replacement filters are used to strip leading and trailing underscores from text fields before tokenization.
- **Field Types**:
    - **Text**: Used for searchable content (Message, Filename).
    - **Keyword**: Used for IDs and exact matches (UserId, ChannelId, Hashtags).
    - **Completion**: Used for suggestion fields in Users and Channels.

### Index Naming Strategy
Indices are created based on time-based aggregation rules:
- **Daily Indices**: Posts newer than a specific cutoff (e.g., 7 days) are routed to indices named `posts_YYYY_MM_DD`.
- **Monthly Indices**: Older posts are aggregated into monthly indices named `postsmonth_YYYY_MM`.

---

## Indexing & Progress Tracking
The module defines structures to manage the state of bulk indexing operations.

### `IndexingProgress`
Tracks the lifecycle and completion state of a bulk indexing job.
- **Counts**: Stores `Total` and `Done` counts for Posts, Channels, Users, and Files.
- **State**: Tracks `LastId` and `LastTimestamp` for each entity type to support resumable indexing.
- **Progress Calculation**: Calculated as the sum of completed items divided by the total items across all enabled entity types, capped at 100%.

### `BulkSettings`
Configures the thresholds for flushing data to the search engine.
- **Flush Interval**: 5 seconds.
- **Flush Bytes**: 10 MiB.
- **Max Line Length**: 10,000 characters for processing.

---

## Entity Relationships
The relationships defined in this module are primarily flat and optimized for search retrieval rather than relational integrity.

```mermaid
erDiagram
    ESPost ||--o{ ESUser : "authored_by (UserId)"
    ESPost ||--o{ ESChannel : "belongs_to (ChannelId)"
    ESChannel ||--o{ ESUser : "contains (MemberIds)"
    ESFile ||--o{ ESPost : "associated_with (PostId)"
```

---

## Data Validation & Constraints
- **URL Extraction**: Only URLs with valid schemes (`http`, `https`) and hosts are extracted from messages for the `ESPost` document.
- **Filename Tokenization**: Filenames are processed by replacing `.` and `-` with spaces to ensure searchability of individual components.
- **Attachment Flattening**: Non-string values in attachment fields are converted to strings; empty fields are excluded to minimize index noise.
- **Version Parsing**: Version strings must follow a strict `Major.Minor.Patch` dot-separated format for compatibility checks.

## Dependencies
- **Internal**:
    - `github.com/mattermost/mattermost/server/public/model`: Source for standard domain models.
    - `github.com/mattermost/mattermost/server/v8/platform/services/searchengine`: Interface for search engine operations.
- **External**:
    - `github.com/elastic/go-elasticsearch/v8`: Used for Elasticsearch-specific type definitions and API requests.


---

## Summary

# Data Models Documentation: `server/enterprise/elasticsearch/common`
