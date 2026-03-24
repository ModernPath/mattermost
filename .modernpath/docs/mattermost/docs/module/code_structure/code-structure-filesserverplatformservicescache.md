# Code Structure: server/platform/services/cache

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/cache`

---

# Code Structure Documentation: `server/platform/services/cache`

## Overview
This module implements a pluggable caching subsystem within the Platform Services layer. It provides a core set of interfaces for caching operations and multiple concrete implementations: a local in-memory LRU cache, a concurrent-optimized striped LRU cache, and a Redis-backed distributed cache. The module utilizes the Factory and Strategy patterns to allow runtime selection of the caching backend and serialization method.

## Directory Structure

```
server/platform/services/cache/
├── cache.go                      # Core interface definitions
├── provider.go                   # Factory logic and provider implementations
├── lru.go                        # Standard LRU cache implementation
├── lru_striped.go                # Sharded LRU cache for high concurrency
├── redis.go                      # Redis-backed cache implementation
├── .mockery.yaml                 # Configuration for mock generation
├── mocks/                        # Auto-generated mocks for testing
│   ├── Cache.go
│   ├── Provider.go
│   └── ExternalCache.go
├── lru_test.go                   # Unit tests and benchmarks for LRU
├── lru_striped_test.go           # Unit tests and benchmarks for Striped LRU
├── lru_striped_bench_test.go     # Concurrency benchmarks for Striped LRU
└── provider_test.go              # Unit tests for provider factory
```

## Core Interfaces

The module defines its contracts in `cache.go`.

### `Cache`
The fundamental interface defining the standard contract for a cache store.
*   **Standard Operations:** `SetWithDefaultExpiry`, `SetWithExpiry`, `Get`, `Remove`, `Purge`.
*   **Bulk Operations:** `GetMulti`, `RemoveMulti`.
*   **Utility:** `Scan` (iteration), `Len` (size), `Name` (identification).
*   **Cluster Integration:** `GetInvalidateClusterEvent` (returns `model.ClusterEvent`).
*   **Error Handling:** Defines `ErrKeyNotFound` for standardizing missing key errors.

### `ExternalCache`
Extends the `Cache` interface to add operations supported by distributed backends.
*   **Atomic Operations:** `Increment`, `Decrement`.

## Implementations

### 1. Local LRU Cache (`lru.go`)
*   **Struct:** `LRU`
*   **Purpose:** Thread-safe, in-memory Least Recently Used cache.
*   **Data Structure:** Uses a doubly linked list (`container/list`) for eviction order and a hash map for O(1) access.
*   **Concurrency:** Protected by a read-write mutex (`sync.RWMutex`).
*   **Features:**
    *   Supports time-based expiration (TTL).
    *   Implements a generational cache mechanism (generation tracking via `Purge`).
    *   Serialization Strategy: Checks if the value implements `msgp.Marshaler`; falls back to `msgpack` if not.

### 2. Striped LRU Cache (`lru_striped.go`)
*   **Struct:** `LRUStriped`
*   **Purpose:** High-performance LRU cache designed to minimize lock contention in concurrent scenarios.
*   **Pattern:** Sharding (Striping).
*   **Mechanism:**
    *   Distributes entries across multiple internal `LRU` buckets.
    *   Uses `xxhash` (via `github.com/cespare/xxhash/v2`) to hash keys and determine bucket assignment.
*   **Sizing Logic:**
    *   Validates that bucket count > 0.
    *   Increases total cache size by 10% (rounded up) before dividing into buckets to reduce false evictions.

### 3. Redis Cache (`redis.go`)
*   **Struct:** `Redis`
*   **Purpose:** Distributed cache provider backed by Redis.
*   **Client:** Uses `github.com/redis/rueidis` for interactions.
*   **Features:**
    *   **Namespacing:** Keys are prefixed with the cache instance name.
    *   **Client-Side Caching:** Utilizes a local cache with a fixed TTL (5 minutes) for read operations.
    *   **Serialization:** Optimizes for `msgp` if available, otherwise uses `msgpack`.
    *   **Metrics:** Integrates with a metrics interface to track operation durations.
    *   **Bulk Operations:** `Scan` iterates in batches of 100 keys.

## Factory Pattern (`provider.go`)

This file manages the instantiation and lifecycle of cache implementations.

### Interfaces & Structs
*   **`Provider` (Interface):** Defines the contract for creating cache instances (`NewCache`), managing connections (`Connect`, `Close`), and configuration (`SetMetrics`, `Type`).
*   **`CacheOptions` (Struct):** Configuration for cache size, expiry, striping behavior, and cluster invalidation events.
*   **`RedisOptions` (Struct):** Configuration for Redis connection parameters (address, password, DB, prefix).
*   **`cacheProvider` (Struct):** Concrete implementation for local LRU caches.
*   **`redisProvider` (Struct):** Concrete implementation for Redis caches.

### Factory Functions
*   **`NewProvider`:** Creates a standard LRU cache provider.
*   **`NewRedisProvider`:** Creates a Redis provider. Configures the client with a 5-second write timeout and a 32MiB local cache per connection.

## Code Patterns & Architectural Decisions

### Strategy Pattern (Serialization)
Both `LRU` and `Redis` implementations inspect the value being cached.
1.  Check if the value implements `msgp.Marshaler` / `msgp.Unmarshaler`.
2.  If yes, use the specialized `msgp` interface for performance.
3.  If no, fall back to the standard `msgpack` library.

### Interface Segregation
The module separates the definition of a generic cache from one that supports distributed atomic operations. `Redis` implements both `Cache` and `ExternalCache`, while local implementations (`LRU`, `LRUStriped`) typically satisfy `Cache`.

### Dependency Injection
The `Redis` struct accepts a metrics interface and client configuration, allowing dependencies to be injected rather than hard-coded.

## Dependencies

### External Libraries
*   **`github.com/redis/rueidis`**: Redis client used by `redis.go`.
*   **`github.com/tinylib/msgp/msgp`**: High-performance serialization interface used for hot structs.
*   **`github.com/vmihailenco/msgpack/v5`**: Standard MessagePack serialization library.
*   **`github.com/cespare/xxhash/v2`**: Fast hashing algorithm used for bucket assignment in `LRUStriped`.
*   **`github.com/stretchr/testify`**: Testing framework (assert, require, mock).

### Internal Dependencies
*   **`github.com/mattermost/mattermost/server/public/model`**: Referenced for `model.ClusterEvent` and data structures (e.g., User, Session) used in tests.
*   **`github.com/mattermost/mattermost/server/v8/einterfaces`**: Referenced for metrics interfaces.

### Runtime Libraries
*   **`container/list`**: Used for the doubly linked list in `LRU`.
*   **`sync`**: Provides mutexes for thread safety.
*   **`time`**: Used for handling TTLs and expirations.

## Testing & Tooling

### Mock Generation
*   **Tool:** `mockery`
*   **Config:** `.mockery.yaml` directs the generation of mocks for all interfaces in the package to the `mocks/` directory.
*   **Artifacts:**
    *   `mocks/Cache.go`: Mock for `Cache` interface.
    *   `mocks/ExternalCache.go`: Mock for `ExternalCache` interface.
    *   `mocks/Provider.go`: Mock for `Provider` interface.

### Test Coverage
*   **Unit Tests:** Located in `lru_test.go`, `lru_striped_test.go`, and `provider_test.go`. Tests cover eviction logic, expiration, serialization, and factory instantiation.
*   **Benchmarks:**
    *   `lru_test.go`: Benchmarks Get/Set operations for various data types.
    *   `lru_striped_bench_test.go`: Benchmarks concurrent load on the striped cache.
    *   `lru_striped_test.go`: Benchmarks hashing algorithms (`xxhash` vs `maphash`).

## Dependency Graph

```mermaid
classDiagram
    direction LR

    class Cache {
        <<interface>>
        +Get(key, value) error
        +Set(key, value, expiry) error
        +Purge() error
        +GetMulti(keys, values) []error
        +Remove(key) error
        +RemoveMulti(keys) error
        +Scan(f) error
        +Len() (int, error)
        +Name() string
        +GetInvalidateClusterEvent() ClusterEvent
    }

    class ExternalCache {
        <<interface>>
        +Increment(key, delta) error
        +Decrement(key, delta) error
    }

    class Provider {
        <<interface>>
        +NewCache(opts) Cache
        +Connect() (string, error)
        +Close() error
        +SetMetrics(m)
        +Type() string
    }

    class LRU {
        -list *list.List
        -items map[string]*entry
        -sync.RWMutex
    }

    class LRUStriped {
        -buckets []*LRU
    }

    class Redis {
        -client *rueidis.Client
        -metrics Metrics
    }

    class cacheProvider {
        +NewCache(opts) Cache
    }

    class redisProvider {
        -client *rueidis.Client
        +NewCache(opts) Cache
    }

    Cache <|-- ExternalCache
    Cache <|.. LRU
    Cache <|.. LRUStriped
    Cache <|.. Redis
    ExternalCache <|.. Redis

    Provider <|.. cacheProvider
    Provider <|.. redisProvider

    LRUStriped *-- LRU : contains buckets of
    redisProvider *-- Redis : creates
    cacheProvider *-- LRU : creates
    cacheProvider *-- LRUStriped : creates
```


---

## Summary

# Code Structure Documentation: `server/platform/services/cache`
