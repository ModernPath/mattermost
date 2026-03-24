# Caching

**Category:** infrastructure
**Status:** active
**Owner:** auto-detected

# Architectural Pattern: Caching

## What it is
In this codebase, **Caching** is implemented as a centralized infrastructure service located within `platform/services/cache`. It serves as a high-performance data retrieval layer that sits between the application logic and the persistence layer (Store). Its primary purpose is to reduce latency and minimize redundant, expensive operations—such as complex database queries or repetitive configuration lookups—by storing frequently accessed data in high-speed memory.

## How it works
The pattern is implemented through a standardized interface defined in `platform/services/cache`, ensuring a consistent API across different subsystems. It follows a **Cache-Aside** and **Decorator** approach:

1.  **Centralized Service:** The `platform/services/cache` directory provides the core logic and interfaces. This allows the application to swap or tune the underlying caching engine (e.g., LRU in-memory cache or an external provider) without changing business logic.
2.  **Store Integration:** The `channels/store` layer utilizes caching to wrap database operations. When data is requested, the system first checks the cache; if a miss occurs, it fetches from the database and populates the cache for future requests.
3.  **Application-Level Caching:** Specific modules like `app/users` and `app/properties` use the cache to store user sessions, profiles, and system-wide configurations. This prevents the "thundering herd" problem during high-traffic events.
4.  **Telemetry & Monitoring:** The pattern is integrated with `platform/services/telemetry`, allowing the system to track cache hit/miss ratios and latency improvements, ensuring the cache is performing effectively.
5.  **Testability:** The presence of `storetest/mocks` indicates that the caching layer is explicitly mocked during testing. This ensures that unit tests remain deterministic and do not rely on the state of a live cache.

## When to Use
*   **High-Read, Low-Write Data:** Ideal for user profiles (`app/users`) and system settings (`app/properties`) where data changes infrequently but is requested on almost every API call.
*   **Expensive Computations:** When the `Store` layer performs complex joins or aggregations that consume significant CPU/IO resources.
*   **Scalability Bottlenecks:** When the database becomes a bottleneck due to the sheer volume of repetitive queries.

## When Not to Use
*   **Highly Volatile Data:** If data changes every few seconds, the overhead of constant cache invalidation may outweigh the performance gains.
*   **Strict Real-Time Consistency:** If the application cannot tolerate even milliseconds of staleness and requires a "source of truth" read for every operation.
*   **Small, One-Off Queries:** For simple lookups that are rarely repeated, the memory overhead of maintaining a cache entry is not justified.

## Key Benefits
*   **Reduced Latency:** drastically speeds up response times by serving data from memory rather than performing disk I/O.
*   **Database Pressure Relief:** Offloads significant traffic from the persistence layer, allowing the database to handle writes more efficiently.
*   **Standardization:** By using a common interface in `platform/services/cache`, developers have a unified way to implement caching, reducing "reinventing the wheel" in different subsystems.
*   **Observability:** Integrated telemetry provides insights into application performance and helps identify which data structures benefit most from being cached.





## Adoptions (3)

### Platform Services

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Platform Services** subsystem of Mattermost, the **Caching** pattern is implemented as a centralized, provider-agnostic infrastructure service located within `server/platform/services/cache`. This service provides a unified interface for the rest of the application to manage transient data, reducing database load and improving latency for high-frequency lookups.

### Implementation Approach
The subsystem utilizes a factory-based architecture to instantiate various cache types, primarily focusing on in-memory **LRU (Least Recently Used)** caches and TTL-based (Time-To-Live) storage. The implementation abstracts the underlying storage mechanism, allowing the application to interact with a consistent API for adding, retrieving, and invalidating entries. In clustered environments, the caching layer works in tandem with the cluster discovery and synchronization services to ensure data consistency across nodes.

### Key Files
*   **`server/platform/services/cache`**: This directory serves as the core of the implementation, containing the interface definitions and the logic for cache creation and management.
*   **`server/channels/app/platform/cluster_discovery.go`**: Essential for the caching pattern in High Availability (HA) setups; it facilitates the communication necessary to invalidate or synchronize caches across different server nodes.
*   **`server/channels/app/busy.go`**: Manages the server's "busy" state, which can influence caching strategies—such as prioritizing cache hits or disabling non-essential background cache updates—to preserve resources under high load.
*   **`api/v4/source/bleve.yaml.enc`**: Defines administrative endpoints (e.g., `PurgeBleveIndexes`) that demonstrate how the platform exposes cache-clearing capabilities via the API.

### Notable Aspects
*   **Cluster Integration**: A significant design choice is the tight coupling between the cache service and the cluster management logic. When a cluster leader change occurs (tracked in `cluster.go`), the platform can trigger specific cache invalidation routines to prevent stale data.
*   **Load-Awareness**: The inclusion of a "busy state" mechanism (`busy.go`) allows the caching layer to be reactive to system pressure, potentially altering how data is cached or evicted during periods of high CPU or memory utilization.
*   **Granular Invalidation**: The system supports specific purge commands for different types of cached data (like search indexes or LDAP metadata), ensuring that administrators can refresh specific subsystems without a full application restart.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/.encryption_metadata.json`
  - `/app/repos/org-20/mattermost_mattermost/files/AGENTS.CLOUD.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/bleve.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/ldap.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/CHANGELOG.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/CONTRIBUTING.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/enable-claude-docs.sh.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/SECURITY.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/brand.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/busy.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/cluster.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/busy.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/busy_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/cluster_discovery.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/cluster_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/config.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/feature_flags.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/goroutines.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/license.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/license_test.go.enc`


### Data Access Layer

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

### Caching Implementation in the Data Access Layer

In the Mattermost architecture, the **Caching** pattern is implemented as a dedicated architectural layer within the Data Access Layer (DAL), specifically located in the `localcachelayer` package. This subsystem acts as a **transparent decorator** (or wrapper) around the base database store, intercepting calls to optimize performance and reduce database load.

#### Implementation Approach
The implementation follows a **write-through/invalidation** strategy. When data is requested, the cache layer checks local memory; if a miss occurs, it fetches from the database and populates the cache. Crucially, the system is designed for distributed environments. It utilizes **cluster-aware invalidation handlers** (e.g., `handleClusterInvalidate...`) to ensure that when data is modified on one node, invalidation signals are broadcast to all other nodes in the cluster, maintaining eventual consistency across the deployment.

#### Key Files
- **`localcachelayer/emoji_layer.go.enc`**: Implements caching for emoji entities, providing optimized lookups by both ID and Name (`Get`, `handleClusterInvalidateEmojiById`).
- **`localcachelayer/channel_layer.go.enc`**: Manages high-frequency metadata, caching counts for channel members, guests, and pinned posts to prevent expensive aggregation queries.
- **`localcachelayer/autotranslation_layer.go.enc`**: Caches configuration and metadata related to auto-translation features.
- **`localcachelayer/content_flagging.go.enc`**: Optimizes the retrieval of reviewer settings and content flagging metadata.
- **`store/layer_generators/main.go.enc`**: While used for generating Retry and Timer layers, it reflects the broader architectural pattern of using code generation to maintain consistent interface wrappers across the store.

#### Notable Aspects
- **Granular Invalidation**: Instead of clearing the entire cache, the system uses specific handlers for different data types (e.g., `handleClusterInvalidateChannelMemberCounts`), allowing for precise cache management.
- **Layered Persistence**: The design adheres to a strict layered persistence model where the cache is a pluggable component that satisfies the `Store` interface, making it transparent to the application logic.
- **Performance-Specific Caching**: The implementation focuses heavily on "counts" and "settings"—data points that are frequently read but would otherwise require complex SQL joins or scans.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/password/hashers/bcrypt_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/password/hashers/hashers_dev.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/plugin_db_driver_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/constants.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/context.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/context_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/doc.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/errors.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/errors_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/layer_generators/main.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/autotranslation_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/channel_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/content_flagging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/emoji_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/emoji_layer_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/file_info_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/file_info_layer_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/layer_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/main_test.go.enc`


### Channels Core

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Channels Core** subsystem of Mattermost, the **Caching** pattern is primarily implemented through a dedicated **Local Cache Layer** situated within the storage abstraction. This layer acts as a decorator or proxy between the application logic and the underlying `SqlStore`.

### Implementation Approach
The caching mechanism is designed to be transparent to the `app` layer. When the application requests data (e.g., a user profile or session), it calls the `Store` interface. The `LocalCacheLayer` intercepts these calls, checking an in-memory cache—typically implemented using a Least Recently Used (LRU) strategy—before querying the database. If a "cache hit" occurs, the data is returned immediately. On a "cache miss," the layer fetches the data from the SQL database, populates the cache for future requests, and then returns the result.

### Key Files
*   **`server/channels/store/localcachelayer/`**: This directory contains the bulk of the implementation, housing the logic for specific entity caches.
*   **`localcachelayer/layer.go`**: The entry point that wraps the base `Store` interface, orchestrating which calls are intercepted for caching.
*   **`localcachelayer/user_layer.go` & `session_layer.go`**: Specific implementations for high-traffic entities. These files define which methods (like `Get` or `GetByToken`) utilize the cache.
*   **`api4/api.go`**: While primarily for routing, the API layer benefits from this infrastructure as it relies on the cached store to maintain low-latency responses for frequent requests like authentication and permission checks.

### Notable Aspects
*   **Reactive Invalidation**: To maintain data integrity, any write operation (Create, Update, Delete) performed through the `LocalCacheLayer` automatically triggers an invalidation of the corresponding cache entry.
*   **Cluster Synchronization**: In multi-node deployments, the subsystem uses a cluster message bus to propagate cache invalidation signals. When one node updates a record, it notifies other nodes to clear their local caches, ensuring eventual consistency across the cluster.
*   **Granular Control**: Caching is not applied globally but is selectively implemented for specific performance-critical stores (e.g., Users, Roles, Schemes) to balance memory usage and speed.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/files/README.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/agents.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/api.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/audit_logging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_test.go.enc`


---
*Exported from ModernPath on 2026-03-24*
