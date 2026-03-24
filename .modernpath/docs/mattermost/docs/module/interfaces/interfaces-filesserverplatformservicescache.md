# Interfaces: server/platform/services/cache

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/cache`

---

# Interfaces Documentation: Platform Services Cache

This document describes the interfaces, protocols, and integration points for the `server/platform/services/cache` module. This module provides a standardized caching layer supporting both local in-memory (LRU) and distributed (Redis) backends.

## Overview

The cache module functions as a service-to-service integration layer. It does not expose public REST or GraphQL endpoints directly; instead, it provides internal Go interfaces and integrates with external Redis services and the Mattermost cluster event system.

## Core API Interfaces (Internal)

The module defines the contract for all caching operations through two primary interfaces in `cache.go`.

### `Cache` Interface
Defines standard operations for both local and distributed stores:
- **`Get(key string, value interface{}) error`**: Retrieves and deserializes a value.
- **`SetWithDefaultExpiry(key string, value interface{}) error`**: Stores a value using the provider's default TTL.
- **`SetWithExpiry(key string, value interface{}, expiration time.Duration) error`**: Stores a value with a specific TTL.
- **`GetMulti(keys []string, values interface{}) []error`**: Bulk retrieval.
- **`Remove(key string) error`**: Deletes a specific key.
- **`RemoveMulti(keys []string) error`**: Bulk deletion.
- **`Purge() error`**: Clears all items (increments generation counter in LRU).
- **`Scan(callback func(key string) bool) error`**: Iterates over valid keys.
- **`Name() string`**: Returns the instance identifier.
- **`GetInvalidateClusterEvent() model.ClusterEvent`**: Returns the event type for cluster-wide invalidation.

### `ExternalCache` Interface
Extends the `Cache` interface with atomic operations typically supported by distributed backends:
- **`Increment(key string, amount int) error`**: Atomically increments a numeric value.
- **`Decrement(key string, amount int) error`**: Atomically decrements a numeric value.

### `Provider` Interface
Acts as a factory and lifecycle manager for cache instances:
- **`NewCache(opts *CacheOptions) (Cache, error)`**: Instantiates a cache based on provided configuration.
- **`Connect() (string, error)`**: Establishes/verifies connection to the backend (e.g., Redis PING).
- **`Close() error`**: Releases resources.
- **`SetMetrics(metrics einterfaces.MetricsInterface)`**: Injects a metrics collector for tracking operation durations.

---

## External Service Integrations

### Redis Integration
The module integrates with Redis via the `rueidis` client (`redis.go`).

- **Protocol**: Redis Serialization Protocol (RESP).
- **Connection Parameters (`RedisOptions`)**:
  - `Address`: Server network address.
  - `Password`: Authentication credential.
  - `DB`: Redis database index.
- **Optimization Features**:
  - **Client-Side Caching**: Uses `rueidis` client-side caching with a fixed `clientSideTTL` of 5 minutes for read operations.
  - **Connection Pool**: Configured with a 5-second write timeout and 32MiB local cache per connection.
  - **Namespacing**: Keys are automatically prefixed with the cache instance name (e.g., `CacheName:Key`).
  - **Batching**: `Scan` operations use a batch size of 100 keys.

---

## Event Systems & Cluster Integration

The module integrates with the Mattermost Cluster system to maintain cache consistency across multiple application nodes.

- **Mechanism**: `model.ClusterEvent`.
- **LRU Invalidation**: The LRU implementation (`lru.go`) supports generation tracking. When a purge or invalidation occurs, the generation counter is incremented, effectively invalidating items from previous generations without immediate memory reallocation.
- **Redis Invalidation**: Hardcoded to `model.ClusterEventNone` as Redis is globally shared and does not require local node invalidation events.

---

## Data Serialization Formats

The module employs a strategy pattern for serialization to balance compatibility and performance.

| Format | Usage | Library |
| :--- | :--- | :--- |
| **msgp** | Optimized "fast-path" for hot structs implementing `msgp.Marshaler/Unmarshaler`. | `github.com/tinylib/msgp/msgp` |
| **msgpack** | Default fallback for general interface serialization. | `github.com/vmihailenco/msgpack/v5` |
| **String/Int** | Native conversion for primitive types in Redis. | Standard `strconv` |

---

## Error Handling

The module uses standard Go error patterns and defines specific sentinel errors for integration logic.

- **`ErrKeyNotFound`**: Explicitly returned by `Get` and `getItem` when a requested key is missing or has expired.
- **Redis Errors**: Direct errors from the `rueidis` client are propagated for connection or command failures.
- **Serialization Errors**: Returns errors if data cannot be encoded or decoded into the provided interface.
- **Validation Errors**: `NewLRUStriped` returns errors if bucket counts are zero or if total size is less than the number of buckets.

---

## Configuration Interfaces

### `CacheOptions` (Struct)
Used to configure individual cache instances:
- `Size`: Maximum number of items.
- `DefaultExpiry`: Default TTL for items.
- `StripedBuckets`: Number of shards for `LRUStriped` (recommended not to exceed CPU count).
- `InvalidateClusterEvent`: The `model.ClusterEvent` triggered on invalidation.

### `RedisOptions` (Struct)
Used to configure the Redis provider:
- `Address`, `Password`, `DB`.
- `ReadOnly`: Boolean for read-only replicas.
- `Prefix`: Global prefix for all keys generated by this provider.


---

## Summary

# Interfaces Documentation: Platform Services Cache
