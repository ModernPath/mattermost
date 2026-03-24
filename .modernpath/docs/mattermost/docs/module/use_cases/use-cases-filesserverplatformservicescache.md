# Use Cases: server/platform/services/cache

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/services/cache`

---

# Use Cases Documentation: Platform Services Cache Module

## Module Overview
The `server/platform/services/cache` module provides a system-level service for data caching, enabling high-performance storage and retrieval of information. It supports two primary caching strategies: a local in-memory Least Recently Used (LRU) cache and a distributed Redis-based cache. The module abstracts the underlying storage mechanism, allowing the system to manage data lifecycle, expiration, and eviction through a unified interface.

**Note:** This is a backend service module. The "User" in these workflows refers to the calling system, services, or developers utilizing the cache API, rather than an end-user interacting with a UI.

## User Roles and Personas
*   **Status:** Not explicitly defined in code.
*   **Note:** The provided code analysis does not contain Role-Based Access Control (RBAC) logic, permission checks, or user persona definitions. Access to the cache is determined by the ability to instantiate the provider or cache instances within the application code.

## Key User Workflows and Business Processes

### 1. Cache Initialization and Configuration
**Objective:** Establish a connection to a caching backend and configure a specific cache instance.

**Workflow:**
1.  **Select Provider:** The system invokes either `NewProvider` (for local LRU) or `NewRedisProvider` (for distributed caching).
    *   *Configuration:* For Redis, connection parameters (address, password, DB) are passed via `RedisOptions`.
2.  **Establish Connection:** The system calls the `Connect()` method on the provider.
    *   *Validation:* For Redis, this executes a PING command to verify connectivity.
    *   *Result:* Returns a connection status string (e.g., "OK").
3.  **Instantiate Cache:** The system calls `NewCache` with `CacheOptions` (defining size, default expiry, striping behavior) to obtain a usable `Cache` interface.

**Business Rules:**
*   **Redis Timeout:** The Redis client connection write timeout is configured to 5 seconds.
*   **Local Cache Striping:** If using a striped LRU cache, the number of stripe buckets must not exceed the number of available CPUs.

### 2. Data Storage (Caching)
**Objective:** Store data in the cache to reduce load on primary data sources.

**Workflow:**
1.  **Store with Default Expiry:** The system calls `SetWithDefaultExpiry(key, value)`.
    *   *Behavior:* The item is stored using the pre-configured Time-To-Live (TTL) for the cache instance.
2.  **Store with Custom Expiry:** The system calls `SetWithExpiry(key, value, duration)`.
    *   *Behavior:* The item is stored with a specific TTL.
3.  **Serialization:** The system automatically handles serialization (using msgpack or msgp) for complex data structures.

**Business Rules:**
*   **LRU Eviction:** If the cache size exceeds the configured limit, the least recently used item is automatically evicted to make space.
*   **Namespacing (Redis):** Cache keys are automatically namespaced using the cache instance name followed by a colon (e.g., `instance:key`).
*   **Update on Access:** Accessing an item updates its position in the LRU list, marking it as "recently used" to prevent eviction.

### 3. Data Retrieval
**Objective:** Fetch cached data efficiently.

**Workflow:**
1.  **Single Item Retrieval:** The system calls `Get(key, destinationInterface)`.
    *   *Success:* The data is deserialized into the provided interface.
    *   *Expiration Check:* If the item has passed its expiry time, it is treated as missing.
2.  **Bulk Retrieval:** The system calls `GetMulti(keys, destinationSlice)`.
    *   *Optimization:* Multiple keys are fetched in a single operation (MGET for Redis) to reduce network overhead.

**Business Rules:**
*   **Error Handling:** If a key is not found or has expired, the operation returns `ErrKeyNotFound`.
*   **Client-Side Caching (Redis):** Read operations utilize a client-side cache with a fixed TTL of 5 minutes to optimize performance.

### 4. Cache Invalidation and Maintenance
**Objective:** Remove stale or unwanted data from the cache.

**Workflow:**
1.  **Remove Specific Items:** The system calls `Remove(key)` or `RemoveMulti(keys)` to delete specific entries.
2.  **Purge All Items:** The system calls `Purge()` to clear all items from the cache instance.
    *   *LRU Behavior:* Purging increments a generation counter; items from previous generations are subsequently treated as missing.
3.  **Scan and Iterate:** The system calls `Scan(callbackFunction)` to iterate over all valid keys in the cache and apply a specific logic (e.g., selective deletion).

**Business Rules:**
*   **Scan Batching (Redis):** Scan operations iterate in batches of 100 keys to manage memory usage.

### 5. Distributed Counter Operations (Redis Only)
**Objective:** Perform atomic arithmetic operations on numeric values stored in the cache.

**Workflow:**
1.  **Increment:** The system calls `Increment(key, amount)` to atomically increase a value.
2.  **Decrement:** The system calls `Decrement(key, amount)` to atomically decrease a value.

**Constraint:** This workflow is only available when using the `ExternalCache` interface (Redis implementation).

### 6. High-Concurrency Caching (Striped LRU)
**Objective:** Optimize cache performance for high-throughput, concurrent scenarios.

**Workflow:**
1.  **Configuration:** The system initializes a cache with striping enabled via `CacheOptions`.
2.  **Sharded Access:** When `Set` or `Get` operations are performed, the system automatically hashes the key to determine the specific "bucket" (shard) responsible for that data.
3.  **Parallel Processing:** Lock contention is minimized because operations on different buckets occur in parallel.

**Business Rules:**
*   **Bucket Count:** The number of striped buckets must be greater than zero.
*   **Capacity Calculation:** The total cache size is increased by 10% (rounded up) before being divided into buckets to reduce false evictions caused by uneven distribution.

## Feature Descriptions (System Perspective)

*   **Multi-Backend Support:** The system supports switching between local in-memory caching (LRU) and distributed caching (Redis) via the Provider interface without changing the calling code.
*   **Automatic Expiration:** Time-based expiration is enforced natively. Items are removed when accessed past their expiry time.
*   **Cluster Invalidation Support:** The cache structure supports integration with cluster invalidation events (via `GetInvalidateClusterEvent`), allowing the cache to react to broader system state changes.
*   **Metrics Integration:** The provider supports setting a metrics interface to track the duration of operations (specifically evidenced in the Redis implementation).

## Edge Cases and Error Handling

*   **Missing Keys:** All retrieval operations (`Get`, `GetMulti`) explicitly handle the case where data does not exist by returning `ErrKeyNotFound`.
*   **Serialization Failures:** The system returns errors if data cannot be serialized (during Set) or deserialized (during Get).
*   **Connection Failures (Redis):** The `Connect` method and subsequent operations return errors if the Redis server is unreachable or fails authentication.
*   **Invalid Configuration:** Initializing a striped cache with zero buckets or a size smaller than the bucket count results in an error during creation.

## Common Usage Patterns

*   **Factory Pattern:** The module consistently uses a factory pattern (`NewProvider`, `NewRedisProvider`, `NewCache`) for instantiation.
*   **Interface Abstraction:** Interactions rely on the `Cache` and `ExternalCache` interfaces, allowing the underlying implementation to be swapped (e.g., from Local to Redis) via configuration.
*   **Bulk Operations:** The API encourages efficiency through `GetMulti` and `RemoveMulti` methods for handling collections of keys.


---

## Summary

# Use Cases Documentation: Platform Services Cache Module
