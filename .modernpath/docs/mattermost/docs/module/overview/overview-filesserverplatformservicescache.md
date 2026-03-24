# Overview: server/platform/services/cache

**Tier:** module
**Angle:** overview
**Target:** `server/platform/services/cache`

---

# Cache Service Module Overview

## Executive Summary

The Cache Service module provides a high-performance, flexible infrastructure for data storage and retrieval within the Platform Services subsystem. It addresses the need for efficient memory management and data access speed by offering two distinct storage strategies: a local, in-memory Least Recently Used (LRU) cache for single-node performance, and a distributed Redis-based cache for multi-server environments.

The module abstracts the complexity of cache management through a unified interface, allowing the system to switch between storage backends without disrupting the application logic. It ensures data consistency through features like automatic eviction of old data, time-based expiration, and support for cluster-wide invalidation events. By optimizing for concurrency with "striped" locking mechanisms and supporting bulk operations, the module is designed to maintain high throughput under heavy load.

## Business Purpose and Goals

Business purpose not explicitly documented in the codebase. The technical purpose is to provide a robust, thread-safe caching layer that supports both local and distributed data storage strategies to optimize system performance.

## Key Capabilities and Features

Based on the implemented code, the module provides the following capabilities:

*   **Local In-Memory Caching:** Implements a thread-safe LRU (Least Recently Used) cache that automatically evicts the least recently accessed items when the cache size exceeds configured limits.
*   **Time-Based Expiration:** Supports setting Time-To-Live (TTL) on data items, ensuring they are automatically removed from the cache after a specified duration.
*   **Distributed Caching:** Provides a Redis-backed provider using the `rueidis` client, enabling data sharing across multiple application instances.
*   **Concurrency Optimization:** Offers a "Striped" cache implementation that shards data across multiple internal buckets (using `xxhash`) to reduce lock contention and improve performance in high-concurrency scenarios.
*   **Bulk Operations:** Supports efficient retrieval and deletion of multiple items in a single operation (`GetMulti`, `RemoveMulti`) to reduce network or processing overhead.
*   **Atomic Operations:** Includes support for atomic increment and decrement operations on integer values, specifically within the distributed cache implementation.
*   **Cluster Invalidation:** Integrates with cluster events to support the purging or invalidation of cache entries across the system.
*   **Serialization Optimization:** Automatically optimizes serialization performance by using `msgp` for "hot" structs while falling back to standard `msgpack` for others.

## Target Audience/Users

Not explicitly documented. The module serves as a platform-level service intended for use by other internal subsystems requiring caching capabilities.

## Business Domain Context

This module operates within the **Platform Services** subsystem. It provides foundational infrastructure for data persistence and retrieval, supporting high-concurrency environments typical of scalable web applications. The module interacts with the broader system through defined interfaces and model structures (e.g., `model.ClusterEvent`).

## High-Level Architecture

The module follows a Factory and Strategy pattern, allowing the application to interact with a generic `Cache` interface while the underlying implementation is determined by a `Provider`.

```mermaid
graph TD
    A[Application / Subsystem] -->|Uses| B[Cache Interface]
    B -->|Instantiated via| C[Provider Factory]
    C -->|Creates| D[Local Cache Provider]
    C -->|Creates| E[Redis Cache Provider]
    D -->|Implements| F[LRU Cache]
    D -->|Implements| G[LRU Striped Cache]
    E -->|Implements| H[Redis Cache]
```

**Components:**
*   **Cache Interface:** Defines the standard contract for operations like Get, Set, Purge, and Remove.
*   **ExternalCache Interface:** Extends the base Cache interface to include atomic operations (Increment/Decrement).
*   **Provider:** Acts as a factory for creating cache instances and managing connection lifecycles.
*   **LRU & LRUStriped:** Concrete implementations for local, in-memory storage.
*   **Redis:** Concrete implementation for distributed, remote storage.

## Technology Stack Summary

The module utilizes the following technologies, as explicitly detected in the codebase:

*   **Languages:** Go, YAML.
*   **Serialization:** `msgpack` (github.com/vmihailenco/msgpack/v5), `msgp` (github.com/tinylib/msgp/msgp).
*   **Redis Client:** `rueidis` (github.com/redis/rueidis).
*   **Hashing:** `xxhash` (github.com/cespare/xxhash/v2) for key distribution in striped caches.
*   **Testing/Mocking:** `testify` for assertions, `mockery` for generating mock implementations.

## Key Metrics and Scale Information

The following configuration constraints and metrics are present in the code:

*   **Redis Local Cache:** The Redis client is configured with a local cache size of **32MiB** per connection.
*   **Redis Timeouts:** The Redis client connection write timeout is set to **5 seconds**.
*   **Scan Batch Size:** Scan operations iterate over keys in batches of **100**.
*   **Concurrency Constraints:** The number of LRU stripe buckets is recommended not to exceed the number of available CPUs.
*   **Capacity Calculation:** The striped cache implementation increases the total requested cache size by **10%** (rounded up) before dividing it into buckets to prevent false evictions.


---

## Summary

# Cache Service Module Overview
