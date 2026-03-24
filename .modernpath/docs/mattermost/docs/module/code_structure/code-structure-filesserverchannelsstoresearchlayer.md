# Code Structure: server/channels/store/searchlayer

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store/searchlayer`

---

# Code Structure Documentation: Search Layer Store

## Overview
The `server/channels/store/searchlayer` module implements a decorator-based architecture for the Mattermost Data Access Layer. Its primary purpose is to intercept database operations (CRUD) and synchronize relevant data with external search engines (e.g., Elasticsearch, OpenSearch) while providing a unified search interface that supports fallbacks to the primary SQL database.

## Directory & File Organization

The module consists of 8 files, organized by the specific data entities they manage:

| File | Responsibility |
| :--- | :--- |
| `layer.go` | The entry point of the module. Defines the `SearchStore` struct and initializes the specialized sub-layers. |
| `channel_layer.go` | Implements `SearchChannelStore`; manages channel indexing and autocompletion. |
| `post_layer.go` | Implements `SearchPostStore`; manages post indexing, deletion, and search execution. |
| `user_layer.go` | Implements `SearchUserStore`; manages user indexing and permission-aware search/autocomplete. |
| `file_info_layer.go` | Implements `SearchFileInfoStore`; manages file metadata and content indexing. |
| `team_layer.go` | Implements `SearchTeamStore`; synchronizes team membership changes with the search index. |
| `utils.go` | Provides shared utility functions for search term normalization. |
| `layer_test.go` | Contains concurrency and thread-safety tests for the search layer. |

## Architectural Patterns

### 1. Decorator Pattern
The module heavily utilizes the Decorator pattern. Each entity-specific store (e.g., `SearchPostStore`) wraps an underlying `store.Store` implementation. It intercepts write operations (Save, Update, Delete) to trigger search engine indexing and overrides read operations (Search, Autocomplete) to route them through the search engine.

### 2. Fallback Pattern
Search operations are designed with a multi-stage fallback mechanism. If an external search engine is disabled in the configuration or encounters a runtime error, the store automatically falls back to executing the search against the SQL database to ensure service continuity.

### 3. Repository Pattern
The module adheres to the Repository pattern by abstracting the complexity of dual-writing (Database + Search Engine) and multi-source reading behind the standard `store` interfaces.

### 4. Proxy/Composition
The `SearchStore` struct in `layer.go` acts as a proxy, composing the base store and specialized search sub-stores, providing a single point of access for the application.

## Key Components & Responsibilities

### SearchStore (`layer.go`)
- **Initialization:** Uses `NewSearchLayer` to bootstrap the layer with a base store and a search engine broker.
- **Configuration Management:** Uses `sync/atomic` to manage thread-safe updates to the search configuration via `UpdateConfig`.
- **Indexing Orchestration:** Provides utility functions like `runIndexFn` to execute indexing tasks either synchronously or asynchronously based on engine settings.

### SearchPostStore (`post_layer.go`)
- **Indexing Constraints:** Explicitly skips indexing for "burn on read" post types.
- **Search Logic:** Iterates through active engines to find posts, filtering results based on the channels the user is permitted to view.

### SearchUserStore (`user_layer.go`)
- **Permission Logic:** Implements `getListOfAllowedChannels` to determine search boundaries based on team/channel view restrictions.
- **Concurrency:** Uses concurrent fetching for user profiles during autocomplete operations.

### SearchChannelStore (`channel_layer.go`)
- **Membership Sync:** Listens for membership changes to update access control lists in the search index.
- **Type Change Handling:** Triggers bulk re-indexing of posts when a channel type changes (e.g., Public to Private) to update metadata.

## Dependency Graph

```mermaid
graph TD
    subgraph SearchLayer
        LS[layer.go: SearchStore]
        CL[channel_layer.go: SearchChannelStore]
        PL[post_layer.go: SearchPostStore]
        UL[user_layer.go: SearchUserStore]
        FL[file_info_layer.go: SearchFileInfoStore]
        TL[team_layer.go: SearchTeamStore]
    end

    subgraph PlatformServices
        SEB[searchengine: Broker]
    end

    subgraph CoreStore
        SQL[sqlstore: SQL Implementation]
    end

    LS --> CL
    LS --> PL
    LS --> UL
    LS --> FL
    LS --> TL
    
    CL --> SEB
    PL --> SEB
    UL --> SEB
    FL --> SEB
    TL --> SEB

    CL --> SQL
    PL --> SQL
    UL --> SQL
    FL --> SQL
    TL --> SQL
```

## External & Internal Dependencies

### Internal Dependencies
- `github.com/mattermost/mattermost/server/v8/channels/store`: Defines the interfaces being decorated.
- `github.com/mattermost/mattermost/server/v8/platform/services/searchengine`: Provides the broker for communicating with external search engines.
- `github.com/mattermost/mattermost/server/public/model`: Shared data structures and configuration models.
- `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging infrastructure for indexing errors and fallbacks.

### External Dependencies
- `github.com/pkg/errors`: Error wrapping and propagation.
- `sync/atomic`: Used in `layer.go` for thread-safe configuration pointers.
- `github.com/stretchr/testify/require`: Used in `layer_test.go` for test assertions.

## Usage Patterns

### Thread-Safe Configuration Updates
The module supports hot-reloading of search configurations. The `SearchStore` maintains an atomic pointer to the `model.Config`, allowing `UpdateConfig` to be called concurrently without locking the entire store.

### Synchronous vs. Asynchronous Indexing
The `runIndexFn` helper in `layer.go` determines the execution context for indexing operations:
- **Synchronous:** If `IsIndexingSync` is true, the operation blocks until the search engine confirms indexing.
- **Asynchronous:** If false, the indexing task is dispatched to a background process.

### Search Sanitization
All search inputs are passed through `sanitizeSearchTerm` in `utils.go`, which specifically removes leading `@` characters to ensure consistent username/mention searching across different backends.


---

## Summary

# Code Structure Documentation: Search Layer Store
