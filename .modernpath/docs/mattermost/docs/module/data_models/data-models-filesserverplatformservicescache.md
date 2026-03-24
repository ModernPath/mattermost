# Data Models: server/platform/services/cache

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/services/cache`

---

# Data Models Documentation: `server/platform/services/cache`

## Overview
This module provides the data structures and configuration schemas necessary for implementing high-performance caching mechanisms within the Platform Services subsystem. It supports both in-memory caching (using LRU eviction strategies) and distributed caching (via Redis).

The module defines the core contracts for cache operations, configuration options for cache initialization, and the internal data structures used for storage and retrieval.

---

## Configuration Models

### `CacheOptions`
*   **Type:** `struct`
*   **Defined In:** `provider.go` (referenced in `lru.go`)
*   **Purpose:** Configuration structure defining cache behavior and limits.
*   **Attributes:**
    *   **Size:** Defines the maximum size of the cache.
    *   **Expiry:** Default time-to-live for cache items.
    *   **Striping Behavior:** Parameters for sharding the cache into buckets (used in `LRUStriped`).
    *   **Cluster Invalidation Events:** Configuration for cluster-wide invalidation support.
*   **Constraints:**
    *   LRU cache stripe buckets should not exceed the number of available CPUs.

### `RedisOptions`
*   **Type:** `struct`
*   **Defined In:** `provider.go`
*   **Purpose:** Configuration structure for Redis connection parameters.
*   **Attributes:**
    *   **Address:** The Redis server address.
    *   **Password:** Authentication password.
    *   **DB:** The specific Redis database number to use.
    *   **Cache Prefix:** A prefix applied to keys stored in Redis.

---

## Core Data Structures (In-Memory)

### `LRU`
*   **Type:** `struct`
*   **Defined In:** `lru.go`
*   **Purpose:** The main cache structure managing the LRU list, item map, and configuration for a single, non-sharded cache instance.
*   **Storage Mechanism:** In-memory hash map for O(1) access and a doubly linked list for eviction order.
*   **Attributes:**
    *   **LRU List:** Manages eviction order.
    *   **Item Map:** Stores references to cached items.
    *   **Configuration:** Reference to `CacheOptions`.
    *   **Generation Counter:** Tracks the current generation to support cache purging without full memory reallocation.
*   **Concurrency:** Protected by a read-write mutex.

### `entry`
*   **Type:** `struct`
*   **Defined In:** `lru.go`
*   **Purpose:** Represents a single item stored within the `LRU` cache.
*   **Attributes:**
    *   **Key:** The identifier for the cached item.
    *   **Value:** The serialized data payload.
    *   **Expiry:** Timestamp or duration indicating when the item expires.
    *   **Generation:** The generation ID in which the item was created.
*   **Behavior:**
    *   Items with non-zero expiry times are removed when accessed after expiration.
    *   Accessing an item updates its position in the `LRU` list.

### `LRUStriped`
*   **Type:** `struct`
*   **Defined In:** `lru_striped.go`
*   **Purpose:** A concurrency-optimized cache that distributes entries across multiple internal `LRU` instances (buckets) to minimize lock contention.
*   **Attributes:**
    *   **Buckets:** A slice of `LRU` instances.
    *   **Name:** String identifier for the cache.
    *   **Cluster Event:** Event type for invalidation.
*   **Distribution Logic:** Keys are hashed using `xxhash` to determine the specific bucket assignment.
*   **Sizing Logic:**
    *   Total cache size is increased by 10% (rounded up) before division into buckets to reduce false evictions.
    *   Total size must be at least equal to the number of buckets.

---

## Core Data Structures (Distributed)

### `Redis`
*   **Type:** `struct`
*   **Defined In:** `redis.go`
*   **Purpose:** Concrete implementation wrapping a Redis client for distributed caching.
*   **Attributes:**
    *   **Name:** The cache instance name.
    *   **Redis Client:** The client instance (using `rueidis`).
    *   **Default Expiry Duration:** The default TTL for items.
    *   **Metrics Interface:** Component for tracking operation duration.
*   **Storage Strategy:**
    *   External Redis store.
    *   Keys are namespaced using the format: `{cache_instance_name}:{key}`.
    *   Utilizes client-side caching with a fixed TTL of 5 minutes for read operations.

---

## Provider Models

### `Provider` (Interface)
*   **Type:** `interface`
*   **Defined In:** `provider.go`
*   **Purpose:** Defines the contract for creating cache instances and managing connections.
*   **Methods:** `NewCache`, `Connect`, `Close`, `SetMetrics`, `Type`.

### `cacheProvider`
*   **Type:** `struct`
*   **Defined In:** `provider.go`
*   **Purpose:** Concrete implementation of `Provider` for local LRU caches.
*   **Behavior:** Instantiates `LRU` or `LRUStriped` caches based on provided options.

### `redisProvider`
*   **Type:** `struct`
*   **Defined In:** `provider.go`
*   **Purpose:** Concrete implementation of `Provider` for Redis-backed caches.
*   **Behavior:** Establishes connections to Redis and creates `Redis` cache instances.

---

## Data Serialization

The module supports two serialization strategies for storing and retrieving data structures:

1.  **msgpack:** Used as the default serialization format (via `github.com/vmihailenco/msgpack/v5`).
2.  **msgp:** A specialized optimization used if the value being cached implements the `msgp.Marshaler` and `msgp.Unmarshaler` interfaces (via `github.com/tinylib/msgp/msgp`). This is used for performance optimization on "hot structs."

---

## Entity Relationships

```mermaid
classDiagram
    class CacheOptions {
        +Size
        +Expiry
        +StripingBehavior
        +ClusterInvalidationEvents
    }

    class RedisOptions {
        +Address
        +Password
        +DB
        +CachePrefix
    }

    class LRU {
        +LRU List
        +Item Map
        +Configuration
        +Generation Counter
    }

    class entry {
        +Key
        +Value
        +Expiry
        +Generation
    }

    class LRUStriped {
        +Buckets (LRU[])
        +Name
        +Cluster Event
    }

    class Redis {
        +Name
        +Redis Client
        +Default Expiry
        +Metrics Interface
    }

    class Provider {
        <<Interface>>
        +NewCache()
        +Connect()
        +Close()
    }

    class cacheProvider {
        +NewCache()
    }

    class redisProvider {
        +NewCache()
        +Connect()
    }

    CacheOptions --> LRU : configures
    CacheOptions --> LRUStriped : configures
    RedisOptions --> redisProvider : configures
    
    LRUStriped "1" *-- "many" LRU : contains (buckets)
    LRU "1" *-- "many" entry : stores
    
    Provider <|-- cacheProvider
    Provider <|-- redisProvider
    
    cacheProvider ..> LRU : creates
    cacheProvider ..> LRUStriped : creates
    redisProvider ..> Redis : creates
```

---

## Constraints and Validation Rules

*   **LRU Eviction:** When the cache size exceeds the configured limit, the least recently used item is automatically evicted.
*   **LRU Expiry:** Items with a non-zero expiry time are removed from the cache when accessed after their expiration time.
*   **LRU Purging:** Purging the cache increments a generation counter; items from previous generations are treated as missing.
*   **Striped Cache Validation:**
    *   The number of striped buckets must be greater than zero.
    *   The total cache size must be at least equal to the number of buckets.
*   **Redis Namespacing:** Cache keys must be namespaced using the cache instance name followed by a colon.
*   **Redis Scan Batch Size:** Scan operations iterate in batches of 100 keys.


---

## Summary

# Data Models Documentation: `server/platform/services/cache`
