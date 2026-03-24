# Caching (Cache-Aside)

**Category:** infrastructure
**Status:** active
**Owner:** auto-discovered

# Architectural Pattern: Cache-Aside (Infrastructure)

## What it is
The **Cache-Aside** pattern (also known as Lazy Loading) is a data access strategy where the application or store layer is responsible for managing the relationship between the primary data store (SQL database) and the caching layer. In this codebase, it is implemented as a performance-oriented infrastructure component that reduces database load and latency by storing frequently accessed objects in memory.

## How it works
In this implementation, the pattern is primarily realized through the `localcachelayer` and specific store implementations within the `sqlstore`. The logic follows a specific lifecycle:

1.  **Read Operations:** When a data request is made (e.g., `GetUser`), the system first checks the `platform/services/cache` layer. If the data is present (a "cache hit"), it is returned immediately. If not (a "cache miss"), the system fetches the data from the SQL database, populates the cache for future requests, and then returns the result.
2.  **Explicit Invalidation:** Unlike transparent caching, this implementation uses **explicit cache management logic**. Store implementations include specific methods like `InvalidateProfileCacheForUser` or `ClearCaches`. When a write, update, or delete occurs in the `sqlstore`, the application explicitly calls these methods to purge stale data from the cache.
3.  **Layered Decorators:** The `localcachelayer` acts as a wrapper around the base SQL stores. It intercepts calls to provide caching logic without polluting the core business logic of the underlying database operations.

## When to Use
*   **High Read-to-Write Ratio:** Ideal for data that is read frequently but updated less often, such as user profiles, system properties, and configuration settings.
*   **Performance Bottlenecks:** When database query execution or connection overhead becomes a primary contributor to request latency.
*   **Resource Heavy Objects:** For data models that require complex joins or heavy processing to assemble from the database.

## When Not to Use
*   **Highly Volatile Data:** If data changes every few seconds, the overhead of constant invalidation and cache misses may outweigh the performance gains.
*   **Strict Real-time Consistency:** If the application cannot tolerate even millisecond-level discrepancies between the database and the cache during the invalidation window.
*   **Low-Memory Environments:** Since the cache resides in memory (LRU caches), caching large datasets with high cardinality can lead to memory exhaustion or frequent evictions.

## Key Benefits
*   **Reduced Database Pressure:** By offloading repetitive queries to memory, the SQL database can reserve resources for complex writes and transactions.
*   **Improved Latency:** In-memory lookups via the `platform/services/cache` are orders of magnitude faster than disk-based SQL queries.
*   **Resilience:** If the cache layer experiences issues, the system can often "fall through" to the database, ensuring the application remains functional, albeit slower.
*   **Granular Control:** Developers have explicit control over exactly when data is evicted (e.g., `InvalidateProfileCacheForUser`), allowing for fine-tuned consistency management.





## Adoptions (2)

### Job Scheduler

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Job Scheduler** subsystem of Mattermost, the **Caching (Cache-Aside)** pattern is implemented to optimize the retrieval of job statuses and metadata, reducing the load on the underlying SQL database during frequent polling or worker check-ins.

### Implementation Approach
The subsystem follows the Cache-Aside logic by explicitly managing the state between the application layer and the database. When the `app` layer (e.g., `GetJob`) requests job information, it first checks for the data in the cache. If a cache miss occurs, it fetches the data from the SQL store and populates the cache for subsequent requests. 

Consistency is maintained through explicit invalidation. When a worker (defined in `base_workers.go`) or a scheduler updates a job's status—such as moving from `pending` to `in_progress` or `success`—the application logic triggers a cache invalidation. This ensures that subsequent calls to the API endpoints in `api4/job.go` return the most recent state without stale data.

### Key Files
- **`server/channels/app/job.go`**: Acts as the primary orchestrator for the pattern. It contains the logic to retrieve jobs and interacts with the store layer where cache-aside checks are performed.
- **`server/channels/jobs/base_workers.go`**: Implements the `SimpleWorker` and status tracking logic. When workers update their progress, these operations trigger the necessary cache updates or invalidations to keep the system synchronized.
- **`server/channels/api4/job.go`**: Exposes endpoints like `getJob`. These read-heavy operations rely on the cache-aside implementation to provide high-performance responses for monitoring tools and UI components.

### Notable Aspects
A significant aspect of this implementation is its role in **cluster synchronization**. For components like the `BatchMigrationWorker`, the cache-aside pattern allows multiple nodes to quickly verify if a migration job is already "in-progress" across the cluster. By using the cache as a fast-access layer for job states, the scheduler prevents race conditions where two nodes might attempt to execute the same batch migration simultaneously, while the SQL database remains the ultimate source of truth for persistence.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/job.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/job_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/job.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/job_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/scheduled_post_job.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/active_users/scheduler.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/active_users/worker.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/base_schedulers.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/base_workers.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/base_workers_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/batch_migration_worker.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/batch_migration_worker_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/batch_report_worker.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/batch_worker.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/batch_worker_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/cleanup_desktop_tokens/scheduler.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/cleanup_desktop_tokens/worker.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/delete_dms_preferences_migration/delete_dms_preferences_migration.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/delete_dms_preferences_migration/delete_dms_preferences_migration_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/jobs/delete_empty_drafts_migration/delete_empty_drafts_migration.go.enc`


### Platform Services

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Platform Services** subsystem of Mattermost, the **Caching (Cache-Aside)** pattern is implemented through explicit management of transient states and data indexes to ensure consistency across distributed nodes. Rather than relying on a transparent caching layer, the application logic is responsible for checking, populating, and—most importantly—invalidating data.

### Implementation Approach
The subsystem implements this pattern by embedding cache-control logic within service-level methods. When data is modified or system states change, the services explicitly trigger invalidation routines. This is particularly evident in how the system handles high-level states like server "busyness" or search indexes. In a clustered environment, this pattern is extended to ensure that an invalidation on one node is propagated to others, preventing stale data from affecting system behavior.

### Key Files
*   **`server/channels/app/platform/busy.go`**: Manages the server’s "busy" state. The `Set` method acts as the cache update mechanism, while `IsBusy` provides a fast-path check to throttle non-essential services without re-calculating system load.
*   **`api/v4/source/bleve.yaml`**: Defines the `PurgeBleveIndexes` endpoint. This is a manual implementation of the cache-aside invalidation logic, allowing administrators to explicitly clear and rebuild search indexes when they become desynchronized from the primary database.
*   **`server/channels/app/platform/cluster_discovery.go`**: Manages the lifecycle of node registrations and heartbeats. It ensures that the "cache" of active cluster members is explicitly updated and cleaned up as nodes join or leave.

### Notable Aspects
*   **Cluster-Aware Invalidation**: A significant design choice is the integration of caching with the clustering layer (`cluster.go`). Invalidation is not just local; the subsystem uses leader-change listeners and cluster-wide events to ensure that state changes (like a "busy" signal) are consistent across all nodes.
*   **Granular Control**: The implementation favors granular invalidation (e.g., purging specific indexes or clearing specific user profiles) over global cache flushes, which minimizes the performance impact on the SQL store during high-traffic periods.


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


---
*Exported from ModernPath on 2026-03-24*
