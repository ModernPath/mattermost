# Interfaces: server/channels/store/searchlayer

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/searchlayer`

---

This documentation describes the interfaces and integration points for the `server/channels/store/searchlayer` module. This module functions as a **Data Access Layer (DAL) decorator**, wrapping the standard SQL store to synchronize data with external search engines and provide search-enabled retrieval.

## Overview

The Search Layer provides a unified interface for data persistence that transparently manages the lifecycle of search indices. It intercepts standard store operations (Save, Update, Delete) to trigger indexing in external search engines (such as Elasticsearch or OpenSearch) and provides specialized search methods that fall back to the SQL database if search engines are unavailable.

## Integration Points

### Internal Service Integrations
The module acts as a bridge between the following internal components:
*   **Base Store (`store.Store`):** The underlying SQL database persistence layer.
*   **Search Engine Broker (`searchengine.SearchEngineInterface`):** The abstraction layer for communicating with external search services.
*   **Request Context:** Uses `request.Context` for logging and multi-tenant/request-scoped operations.

### External Service Protocols
While the module does not define REST endpoints directly, it manages the protocol for data synchronization with external search services:
*   **Indexing Protocol:** Data is sent to search engines either **synchronously** or **asynchronously** based on the `IsIndexingSync` configuration in the search engine settings.
*   **Fallback Mechanism:** If an external search engine query fails or the engine is disabled, the module automatically routes the request to the underlying SQL store's search implementation.

## Service Interfaces

The module is organized into specialized sub-stores, each providing specific integration points for different data types.

### 1. File Search Interface (`SearchFileInfoStore`)
Manages the lifecycle of file metadata and content in search indices.
*   **Search Operations:** `Search(params)` returns `*model.FileInfoList`.
*   **Indexing Triggers:** 
    *   `Save`: Indexes file metadata upon creation.
    *   `SetContent`: Re-indexes when file content is extracted/updated.
    *   `AttachToPost`: Re-indexes when a file is associated with a post.
*   **Deletion Triggers:** `PermanentDelete`, `PermanentDeleteBatch`, and `PermanentDeleteByUser` remove file data from the search index.

### 2. Channel Search Interface (`SearchChannelStore`)
Synchronizes channel state and membership for autocompletion.
*   **Search Operations:** 
    *   `Autocomplete(term)`: Returns `model.ChannelListWithTeamData`.
    *   `AutocompleteInTeam(teamId, term)`: Returns `model.ChannelList`.
*   **Indexing Rules:**
    *   **Private Channels:** Require a list of member IDs to be indexed to enforce search permissions.
    *   **Type Changes:** If a channel type changes (e.g., Public to Private), the store triggers a re-index of all posts within that channel to update their `channel_type` metadata.

### 3. Post Search Interface (`SearchPostStore`)
Integrates message searching with external engines.
*   **Search Operations:** `SearchPostsForUser(params)` returns `*model.PostSearchResults`.
*   **Security Constraint:** Posts with the type `burn on read` are explicitly excluded from indexing.
*   **Authorization:** Search results are filtered to only include channels where the requesting user has membership.

### 4. User Search Interface (`SearchUserStore`)
Handles user discovery and autocompletion.
*   **Search Operations:** 
    *   `Search(params)`: Returns `[]*model.User`.
    *   `AutocompleteUsersInChannel(channelId, term)`: Returns `*model.UserAutocompleteInChannel`.
*   **Permission Logic:** Implements `getListOfAllowedChannels` to restrict user search results based on team membership and channel view restrictions.

### 5. Team Membership Interface (`SearchTeamStore`)
Synchronizes team membership changes to ensure search results reflect current access levels.
*   **Membership Triggers:** `SaveMember`, `UpdateMember`, and `RemoveMember` trigger re-indexing of the affected user and the team's channels.

## Data Formats and Sanitization

### Input Sanitization
The module provides a utility interface for normalizing search input:
*   **Function:** `sanitizeSearchTerm(term string)`
*   **Logic:** Explicitly removes leading `@` characters from search terms to ensure consistency in username/mention searches.

### Response Formats
The module utilizes standard Mattermost `model` structures for all interface responses:
*   `*model.PostSearchResults`
*   `*model.FileInfoList`
*   `*model.UserAutocompleteInChannel`
*   `model.ChannelListWithTeamData`

## Error Handling and Reliability

*   **Logging:** Errors during indexing (e.g., search engine timeouts) are logged via `mlog` but do not fail the primary database transaction.
*   **Resiliency:** If search engines are disabled in the configuration or return an error, the layer falls back to the database. If database search is also disabled, an empty result set is returned.
*   **Consistency:** The `indexChannelsForTeam` operation uses a master database context to fetch members, preventing issues related to database replica lag during indexing.

## Configuration Interface

The search layer's behavior is modified dynamically via the `UpdateConfig` method.
*   **Thread Safety:** Configuration updates are handled via atomic pointers to ensure thread-safe access during concurrent search requests.
*   **Sync vs Async:** The `runIndexFn` utility determines whether indexing operations block the current execution thread based on the `IsIndexingSync` property of the active search engine.


---

## Summary

This documentation describes the interfaces and integration points for the `server/channels/store/searchlayer` module. This module functions as a **Data Access Layer (DAL) decorator**, wrapping the standard SQL store to synchronize data with external search engines and provide search-enabled retrieval.
