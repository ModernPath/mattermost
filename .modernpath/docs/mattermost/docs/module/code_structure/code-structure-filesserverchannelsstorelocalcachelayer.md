# Code Structure: server/channels/store/localcachelayer

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store/localcachelayer`

---

# Code Structure Documentation: `server/channels/store/localcachelayer`

## Overview
The `localcachelayer` module serves as a high-performance intermediary within the **Data Access Layer**. It implements a **Decorator Pattern** (or Proxy) around the primary data store (typically a SQL-based store) to provide in-memory caching. Its primary objective is to reduce database read latency and load by serving frequently accessed data from local memory while maintaining consistency across a distributed cluster via invalidation messages.

## Directory Organization & Naming
The module is organized by entity-specific files, where each file provides a caching wrapper for a corresponding store interface.

- **Core Initialization**: `layer.go` contains the root `LocalCacheStore` struct and the `NewLocalCacheLayer` constructor.
- **Entity Layers**: Files named `[entity]_layer.go` (e.g., `user_layer.go`, `post_layer.go`) implement the caching logic for specific data types.
- **Testing Infrastructure**: 
    - `*_layer_test.go`: Unit tests for specific caching logic.
    - `main_test.go`: Provides mock providers and store helpers for the test suite.
    - `layer_test.go`: Handles store initialization and teardown for integration-style tests.

## Key Components & Responsibilities

### 1. LocalCacheStore (`layer.go`)
The central coordinator that aggregates all entity-specific cached stores.
- **Responsibilities**: Initializes cache buckets with specific TTLs (Time-To-Live) and size limits. It wires the underlying base store to the specialized cache layers.
- **Data Structures**: Holds references to `cache.Cache` instances for Reactions, Roles, Users, Channels, Posts, etc.

### 2. Entity-Specific Store Wrappers
Each sub-store (e.g., `LocalCacheUserStore`, `LocalCacheChannelStore`) embeds its corresponding interface from the base `store` package.

| Component | File | Key Responsibilities |
| :--- | :--- | :--- |
| **LocalCacheUserStore** | `user_layer.go` | Manages complex buckets for profiles by ID, channel, and global lists. Handles "master-read" forcing for recently invalidated IDs. |
| **LocalCachePostStore** | `post_layer.go` | Caches ETags, last post times, and specific paginated post lists (offsets of 0 with limits of 30/60). |
| **LocalCacheChannelStore** | `channel_layer.go` | Caches member counts, guest counts, and pinned post counts. |
| **LocalCacheRoleStore** | `role_layer.go` | Caches role objects by name and permissions, using joined role names as keys for higher-scoped permissions. |
| **LocalCacheFileInfoStore** | `file_info_layer.go` | Caches file metadata by ID and post association, including storage usage metrics. |
| **LocalCacheReadReceiptStore**| `read_receipt_layer.go`| Caches individual receipts (PostID:UserID) and reconstructed reader lists. |

## Architectural Patterns

### Cache-Aside (Read-Through)
Most retrieval methods follow this pattern:
1. Check the local cache for the requested key.
2. If found, return a copy of the data (to prevent mutation of the cached object).
3. If not found, query the underlying database store.
4. Populate the cache with the result before returning to the caller.

### Write-Through (via Invalidation)
Mutative operations (Save, Update, Delete) perform the database action first and then trigger cache invalidation. This is often paired with **Cluster-Wide Invalidation**:
- **Mechanism**: Methods like `InvalidateProfileCacheForUser` send a `ClusterMessage` to other nodes in the cluster.
- **Handling**: Each layer implements private methods like `handleClusterInvalidateScheme` or `handleClusterInvalidateEmojiById` to process these messages and purge local memory.

### Defensive Copying
As evidenced in `user_layer_test.go`, the layer ensures that cached pointers are not shared directly. When data is retrieved from the cache, a copy is returned to ensure that external modifications to the object do not corrupt the cached state.

### Striped Caching
To improve concurrency, some caches (like Roles in `layer.go`) are configured with multiple buckets based on CPU count to reduce mutex contention.

## Dependency Graph

```mermaid
graph TD
    subgraph LocalCacheLayer
        LCS[LocalCacheStore] --> LCUS[LocalCacheUserStore]
        LCS --> LCPS[LocalCachePostStore]
        LCS --> LCCS[LocalCacheChannelStore]
        LCS --> LCRS[LocalCacheRoleStore]
    end

    subgraph PlatformServices
        LCS --> CP[cache.Provider]
    end

    subgraph BaseStore
        LCUS --> US[UserStore Interface]
        LCPS --> PS[PostStore Interface]
        LCCS --> CS[ChannelStore Interface]
    end

    subgraph Model
        LCUS --> M[model.User]
        LCPS --> MP[model.Post]
    end
```

### External Dependencies
- `github.com/mattermost/mattermost/server/public/model`: Data structures and constants.
- `github.com/mattermost/mattermost/server/v8/platform/services/cache`: Underlying LRU/In-memory cache implementation.
- `github.com/mattermost/mattermost/server/v8/channels/store`: Interfaces for the base data access layer.
- `sync`: Mutexes for local state tracking (e.g., `userProfileByIdsInvalidations`).

## Code Patterns & Decisions
- **Graceful Fallback**: Errors during cache operations (e.g., `cache.ErrKeyNotFound`) are handled silently or logged as warnings, with the system falling back to the master database.
- **Context-Aware Reads**: Some layers (like `user_layer.go` and `emoji_layer.go`) check a local invalidation map. If a key was recently invalidated, they force the request context to use the master database to ensure consistency during the replication lag.
- **Key Formatting**: Cache keys are often constructed using specific prefixes or joined strings (e.g., `postID + ":" + userID` for read receipts).
- **Conditional Caching**: Not all queries are cached. For example, `GetAllProfiles` only caches the first 100 users (webapp default), and `GetPosts` only caches specific page sizes (30 or 60).


---

## Summary

# Code Structure Documentation: `server/channels/store/localcachelayer`
