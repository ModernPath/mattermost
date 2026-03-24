# Interfaces: server/platform/services/searchengine

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/searchengine`

---

# Interfaces Documentation: Search Engine Service

## Overview
The `searchengine` module provides a Go-based abstraction layer for search operations within the Mattermost platform. It defines a standardized contract (`SearchEngineInterface`) that decouples the core application from specific search provider implementations (e.g., Elasticsearch, Database). The module utilizes a Broker pattern to manage the lifecycle, configuration, and selection of the active search engine.

**Note:** This module exposes internal Go interfaces and service brokers, not REST/HTTP endpoints. Integration occurs via direct Go function calls and interface implementation.

## Core Integration Interface

The primary integration point for consumers of this service is the `SearchEngineInterface`, defined in `interface.go`. This interface mandates the contract for indexing, searching, and managing data within a search backend.

### Lifecycle & Configuration Management
These methods handle the operational state and configuration of the search engine.

*   **`Start()`**
    *   **Purpose:** Initializes the search engine service.
    *   **Returns:** `*model.AppError`
*   **`Stop()`**
    *   **Purpose:** Shuts down the search engine service.
    *   **Returns:** `*model.AppError`
*   **`UpdateConfig()`**
    *   **Purpose:** Updates the search engine configuration dynamically.
    *   **Returns:** `none`
*   **`TestConfig()`**
    *   **Purpose:** Validates the search engine configuration.
    *   **Returns:** `*model.AppError`

### Status & Capability Checks
Methods to query the current state and enabled features of the search engine.

*   **`IsActive()`**: Checks if the search engine is currently active and running (`bool`).
*   **`IsEnabled()`**: Checks if the search engine is enabled in configuration settings (`bool`).
*   **`IsIndexingEnabled()`**: Checks if the indexing feature is enabled (`bool`).
*   **`IsSearchEnabled()`**: Checks if the search feature is enabled (`bool`).
*   **`IsAutocompletionEnabled()`**: Checks if the autocompletion feature is enabled (`bool`).
*   **`IsIndexingSync()`**: Checks if indexing is performed synchronously (`bool`).
*   **`GetName()`**: Returns the name of the search engine provider (`string`).
*   **`GetVersion()`**: Retrieves the integer version of the search engine (`int`).
*   **`GetFullVersion()`**: Retrieves the full version string of the search engine (`string`).
*   **`GetPlugins()`**: Returns a list of plugins installed or active in the search engine (`[]string`).

### Indexing Operations
Methods to add or update entities in the search index.

*   **`IndexPost`**: Adds or updates a post in the search index.
*   **`IndexChannel`**: Adds or updates a channel in the search index, including user access lists for private channels.
*   **`IndexUser`**: Adds or updates a user in the search index.
*   **`IndexFile`**: Adds or updates a file in the search index.
*   **`SyncBulkIndexChannels`**: Performs a bulk synchronization of channels into the search index.

### Search Operations
Methods to query the search index.

*   **`SearchPosts`**
    *   **Purpose:** Searches for posts matching given parameters across specified channels.
    *   **Returns:** `([]string, model.PostSearchMatches, *model.AppError)`
*   **`SearchChannels`**
    *   **Purpose:** Searches for channels based on a term string.
    *   **Returns:** `([]string, *model.AppError)`
*   **`SearchUsersInChannel`**
    *   **Purpose:** Searches for users within a specific channel.
    *   **Returns:** `([]string, []string, *model.AppError)`
*   **`SearchUsersInTeam`**
    *   **Purpose:** Searches for users within a specific team.
    *   **Returns:** `([]string, []string, *model.AppError)`
*   **`SearchFiles`**
    *   **Purpose:** Searches for files matching the given parameters.
    *   **Returns:** `([]string, *model.AppError)`

### Deletion & Data Retention
Methods to remove data from the index or manage retention policies.

*   **`DeletePost`**: Removes a specific post from the search index.
*   **`DeleteChannelPosts`**: Removes all posts associated with a specific channel from the index.
*   **`DeleteUserPosts`**: Removes all posts created by a specific user from the index.
*   **`DeleteChannel`**: Removes a specific channel from the search index.
*   **`DeleteUser`**: Removes a specific user from the search index.
*   **`DeleteFile`**: Removes a specific file from the search index.
*   **`DeletePostFiles`**: Removes files associated with a specific post from the index.
*   **`DeleteUserFiles`**: Removes all files associated with a specific user from the index.
*   **`DeleteFilesBatch`**: Removes a batch of files from the index based on time and limit criteria.
*   **`PurgeIndexes`**: Deletes all data from the search indexes.
*   **`PurgeIndexList`**: Deletes data from a specific list of indexes.
*   **`DataRetentionDeleteIndexes`**: Deletes index data older than a specified cutoff time for data retention compliance.

### Maintenance & Utilities
*   **`RefreshIndexes`**: Forces a refresh of the search indexes to make changes visible.
*   **`UpdatePostsChannelTypeByChannelId`**: Updates the channel type metadata for posts in the index.
*   **`BackfillPostsChannelType`**: Bulk updates channel type metadata for posts across multiple channels.

## Service Broker

The `Broker` struct (defined in `searchengine.go`) acts as the central manager for search engine implementations. It handles the registration of specific engines (like Elasticsearch) and determines which engine is currently active based on configuration.

### Broker Interface

*   **`NewBroker(*model.Config)`**
    *   **Purpose:** Factory function to create a new Broker instance initialized with a configuration.
    *   **Returns:** `*Broker`
*   **`RegisterElasticsearchEngine(SearchEngineInterface)`**
    *   **Purpose:** Registers an Elasticsearch engine implementation with the broker.
    *   **Returns:** `none`
*   **`UpdateConfig(*model.Config)`**
    *   **Purpose:** Updates the broker's configuration and propagates the update to the registered Elasticsearch engine if present.
    *   **Returns:** `*model.AppError`
*   **`GetActiveEngines()`**
    *   **Purpose:** Returns a list of currently active and registered search engines.
    *   **Returns:** `[]SearchEngineInterface`
*   **`ActiveEngine()`**
    *   **Purpose:** Determines and returns the name of the active search engine. Logic defaults to 'database' if no external engine is active, or 'none' if database search is disabled.
    *   **Returns:** `string`

## Error Handling

The module utilizes a standard error handling pattern via the `*model.AppError` type.
*   Most methods within `SearchEngineInterface` return `*model.AppError` to indicate success or failure, allowing the caller to handle errors explicitly.
*   The `Broker.UpdateConfig` method returns `*model.AppError`.
*   Not determined from available code: Specific error codes or detailed error message formats beyond the use of `*model.AppError`.

## Dependencies

### Internal Dependencies
*   `github.com/mattermost/mattermost/server/public/model`: Used for core data structures (e.g., `AppError`, `Config`) and domain models.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Used for request context handling.
*   `github.com/mattermost/mattermost/server/v8/channels/utils`: Used by utility functions.

### Runtime Dependencies
*   `regexp`: Used for regex compilation in utility functions.
*   `strings`: Used for string manipulation in utility functions.
*   `time`: Used for time-related operations in the interface.

### Test Dependencies
*   `github.com/stretchr/testify/assert`: Used for assertions in unit tests.
*   `github.com/stretchr/testify/mock`: Used for generating and managing mock objects.


---

## Summary

# Interfaces Documentation: Search Engine Service
