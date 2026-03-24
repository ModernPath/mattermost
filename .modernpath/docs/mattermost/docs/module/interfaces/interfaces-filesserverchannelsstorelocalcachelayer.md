# Interfaces: server/channels/store/localcachelayer

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/localcachelayer`

---

This documentation describes the interfaces, integration points, and communication protocols for the `server/channels/store/localcachelayer` module.

## Overview
The `localcachelayer` serves as a high-performance intermediary within the Data Access Layer. It implements a **Decorator/Proxy** pattern, wrapping the primary SQL-based data store with an in-memory caching layer. Its primary interface is the internal Go `store.Store` interface, providing cached versions of sub-stores such as `UserStore`, `ChannelStore`, `PostStore`, and `RoleStore`.

The module communicates with other system components through three primary mechanisms:
1.  **Internal Store APIs**: Implementing the standard Data Access Layer interfaces.
2.  **Cluster Synchronization Protocol**: An event-driven system for maintaining cache consistency across multiple server nodes.
3.  **External Cache Integration**: Support for external providers like Redis.

---

## Internal Store Interfaces
The module provides cached implementations of several core store interfaces. These are called by the application logic (App layer) instead of the raw SQL store.

### Key Implementation Patterns
*   **Cache-Aside / Read-Through**: Methods check the local cache first. On a miss, they query the underlying database and populate the cache.
*   **Write-Through (via Invalidation)**: Mutations (Save, Update, Delete) are passed to the underlying store, followed by local and cluster-wide cache invalidation.
*   **Forced Master Read**: Certain methods (e.g., in `user_layer.go` and `emoji_layer.go`) support a mechanism to bypass the cache and force a read from the master database if a record was recently invalidated.

---

## Cluster Synchronization Protocol
The module integrates with the server's cluster interface to maintain data consistency across distributed nodes. This is an internal "PubSub" style integration.

### Cluster Invalidation Events
When data is modified on one node, a cluster message is broadcast. The following event types and handlers are explicitly defined in the code:

| Event/Entity | Handler Function | Invalidation Scope |
| :--- | :--- | :--- |
| **Reactions** | `handleClusterInvalidateReaction` | Specific Post ID or Full Purge |
| **Roles** | `handleClusterInvalidateRole` | Role Name or Full Purge |
| **Schemes** | `handleClusterInvalidateScheme` | Scheme ID or Full Purge |
| **Users** | `handleClusterInvalidateScheme` | User ID or Full Purge |
| **Channels** | `handleClusterInvalidateChannelById` | Channel ID |
| **Webhooks** | `handleClusterInvalidateWebhook` | Webhook ID or Full Purge |
| **Emojis** | `handleClusterInvalidateEmojiById` | Emoji ID or Name |
| **Read Receipts** | `handleClusterInvalidateReadReceipts` | Full Purge |

### Message Format
While the exact wire format is not defined in this layer, the handlers process messages containing:
*   **IDs**: Specific identifiers (User ID, Channel ID, Post ID) to remove from local memory.
*   **Clear Commands**: Instructions to purge an entire cache bucket (e.g., `ClearCaches`).

---

## External Service Integrations

### Redis / External Cache Providers
The `read_receipt_layer.go` explicitly supports integration with external cache providers (such as Redis).
*   **Pattern-Based Invalidation**: For external caches, the system uses key patterns (e.g., `postID:*`) to clear related entries efficiently, rather than performing a full purge.
*   **Minimal Payload**: To optimize memory, only the `ExpireAt` field of read receipts is cached, with the full object reconstructed using the cache key (PostID:UserID).

---

## Error Handling & Reliability
The interface between the cache layer and the caller handles errors as follows:

*   **Cache Misses**: Not treated as errors; the system transparently falls back to the underlying SQL store.
*   **Cache Read/Scan Failures**: In `autotranslation_layer.go`, if a cache scan fails, the system triggers a full cache purge as a safety fallback to ensure data consistency.
*   **Database Errors**: Errors returned by the underlying SQL store are passed directly back to the caller.
*   **Graceful Degradation**: In `user_layer.go`, `cache.ErrKeyNotFound` is handled gracefully to prevent unnecessary error logging during standard lookups.

---

## Integration Constraints & Business Rules

### Pagination Constraints
*   **GetAllProfiles**: The cache is only utilized if the request options are for the default view (Page 0, PerPage 100).
*   **GetPosts**: Post lists are only cached when the offset is 0 and the limit is exactly 30 or 60.

### Consistency Rules
*   **Local Invalidation Tracking**: `user_layer.go` and `emoji_layer.go` maintain a local mutex-protected map of recently invalidated IDs. If a request arrives for an ID in this map, the system forces a read from the master database to prevent reading stale data during replication lag.
*   **Copy-on-Read**: As evidenced in `user_layer_test.go`, the interface is designed to return copies of cached data to prevent external mutations from affecting the internal cache state.

### Cascading Invalidations
Certain interface calls trigger multiple cache clears:
*   **Scheme Deletion**: Invalidates the specific Scheme, the entire Role cache, and the entire Role Permissions cache.
*   **Team Update**: If a team is soft-deleted, it purges all user team ID caches and the role permissions cache.


---

## Summary

This documentation describes the interfaces, integration points, and communication protocols for the `server/channels/store/localcachelayer` module.
