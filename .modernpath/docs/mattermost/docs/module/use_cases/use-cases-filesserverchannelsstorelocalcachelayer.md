# Use Cases: server/channels/store/localcachelayer

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/store/localcachelayer`

---

This documentation describes the user-facing workflows and business processes supported by the `server/channels/store/localcachelayer` module. This module acts as a high-performance intermediary between the application logic and the primary database, optimizing data retrieval through multi-layered caching and cluster-wide synchronization.

## Overview

The `localcachelayer` provides a transparent caching mechanism for core Mattermost entities. From a user perspective, this module ensures that frequently accessed data—such as user profiles, channel member counts, and post lists—is delivered with minimal latency. It also ensures data consistency across a distributed server cluster by propagating invalidation events when data is modified.

## User Roles and Personas

While this module is a backend data access component, the following roles are implicitly evidenced through the implemented logic:

*   **General User:** Interacts with channels, posts, reactions, and profiles. Their experience is optimized by reduced database load.
*   **System Administrator:** Performs actions that trigger broad cache invalidations, such as updating system schemes, roles, or teams.
*   **Content Reviewer:** Managed via `LocalCacheContentFlaggingStore`, specifically regarding reviewer settings and IDs.

## Key User Journeys and Workflows

### 1. Discovering User Profiles
Users frequently view profiles in the team sidebar, within channels, or via the user search/list.
*   **Workflow:** When a user requests a profile (by ID or name), the system checks the `LocalCacheUserStore`. 
*   **Business Rule:** To ensure consistency, if a user's profile was recently updated, the system forces a read from the master database (bypassing the cache) if the ID is present in the local invalidation map.
*   **Optimization:** The "All Users" list is specifically cached for the webapp's default view (Page 0, 100 items per page). Requests with different pagination parameters bypass this cache.

### 2. Interacting with Channels
Users monitor channel activity, including member counts and pinned messages.
*   **Workflow:** As users join/leave channels or pin posts, the `LocalCacheChannelStore` manages counts for members, guests, and pinned posts.
*   **Consistency:** Data mutations (like joining a channel) trigger `InvalidateMemberCount`, which clears the local cache and notifies all other nodes in the cluster to do the same.

### 3. Reading and Reacting to Messages
The core messaging experience relies on fast retrieval of posts, reactions, and read receipts.
*   **Post Retrieval:** `LocalCachePostStore` caches post lists for common view sizes (exactly 30 or 60 posts).
*   **Read Receipts:** When a user reads a post, the `LocalCacheReadReceiptStore` updates the receipt and reconstructs the "post readers list" cache. To save memory, only the expiration timestamp is cached, as the PostID and UserID are part of the cache key.
*   **Reactions:** When a user adds or removes a reaction, the cache for that specific Post ID is invalidated. If an administrator deletes an emoji globally, the entire reaction cache is purged.

### 4. Administrative Configuration Updates
Administrators modify system-wide settings that affect all users.
*   **Scheme/Role Updates:** When an admin saves a new Scheme or modifies a Role, the `LocalCacheSchemeStore` and `LocalCacheRoleStore` invalidate not only the specific entity but also cascading caches like "Role Permissions" to ensure security changes take effect immediately across the cluster.
*   **Team Management:** If a team is soft-deleted, the `LocalCacheTeamStore` purges all cached user-team associations to prevent users from accessing deleted resources.

### 5. Content Moderation
*   **Workflow:** The system retrieves reviewer settings via `LocalCacheContentFlaggingStore`. These settings are cached to ensure that flagging actions can be processed quickly without repeated database lookups for the list of authorized reviewers.

## Business Process Flows

### Cluster-Wide Cache Invalidation
The module implements a critical process to maintain data integrity across multiple server instances.

```mermaid
sequenceDiagram
    participant User
    participant Node A (LocalCacheLayer)
    participant Database
    participant Cluster (Other Nodes)

    User->>Node A: Update User Profile
    Node A->>Database: Save Updated Profile
    Node A->>Node A: Invalidate Local Profile Cache
    Node A->>Cluster: Broadcast Invalidation Message
    Cluster->>Cluster: Invalidate Local Cache on all nodes
    Note over Node A, Cluster: Consistency maintained across environment
```

### Data Access Optimization Rules
The module enforces specific constraints on when caching is applied to balance performance and memory:
*   **Post Lists:** Only cached if `Offset == 0` and `Limit` is 30 or 60 (`LocalCachePostStore.GetPosts`).
*   **User Profiles:** `GetAllProfiles` is only cached for the specific webapp default (Page 0, 100 per page).
*   **Auto-Translation:** User language preferences are only cached if the value is non-empty (`LocalCacheAutoTranslationStore.GetUserLanguage`).

## Edge Cases and Error Handling

*   **Cache Miss Fallback:** If a cache read fails or the key is not found (`cache.ErrKeyNotFound`), the system gracefully falls back to the underlying database store.
*   **Forced Master Read:** To prevent "stale data" issues immediately after an update, the `LocalCacheUserStore` and `LocalCacheEmojiStore` track recently invalidated IDs. Any request for these IDs within a short window is forced to query the master database.
*   **Scan Failures:** In complex invalidations (e.g., `InvalidateUserLocaleCache`), if a targeted scan of the cache fails, the system performs a full cache purge as a safety measure to prevent serving incorrect data.
*   **Defensive Copying:** As evidenced in `user_layer_test.go`, the cache layer returns copies of stored data objects to prevent external modifications from corrupting the internal cached state.

## Permissions and Access Control
*   **Role-Based Access:** The `LocalCacheRoleStore` manages role permissions. Cache keys for permissions are constructed by joining sorted role names (e.g., `role1/role2`), ensuring that permission checks are both fast and accurate to the user's assigned roles.
*   **Scheme-Dependent Permissions:** Deleting a scheme triggers a purge of the entire Role and Role Permissions cache, ensuring that access control changes are enforced immediately.
*   **Terms of Service:** The `LocalCacheTermsOfServiceStore` ensures that the latest version of the TOS is always served quickly, supporting the workflow where users must agree to terms before accessing the system.


---

## Summary

This documentation describes the user-facing workflows and business processes supported by the `server/channels/store/localcachelayer` module. This module acts as a high-performance intermediary between the application logic and the primary database, optimizing data retrieval through multi-layered caching and cluster-wide synchronization.
