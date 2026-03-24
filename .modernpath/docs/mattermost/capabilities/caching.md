# Caching

**Category:** infrastructure

Implements caching strategies for frequently accessed data, such as user profiles, with mechanisms to invalidate caches upon updates.

## Implementations

### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Caching in Channels Core

### `server/channels/app/platform/session_test.go`
To validate the correctness of session management, caching, and role synchronization logic within the Platform Service.

**Key functions:** `TestCache`, `TestSetSessionExpireInHours`, `TestOAuthRevokeAccessToken`, `TestUpdateSessionsIsGuest`

### `server/channels/app/users/utils.go`
Provides user-related utility functions for domain validation, profile sanitization, and username checking.

**Key functions:** `CheckUserDomain`, `CheckEmailDomain`, `(us *UserService) sanitizeProfiles`, `(us *UserService) SanitizeProfile`, `(us *UserService) GetSanitizeOptions`



**Key Files:**
  - `server/channels/app/platform/session_test.go`
  - `server/channels/app/users/utils.go`


### Data Access Layer

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Caching in Data Access Layer

### `server/channels/store/localcachelayer/content_flagging.go`
To provide a caching layer for content flagging operations, specifically optimizing the retrieval of reviewer settings.

**Key functions:** `handleClusterInvalidateContentFlagging`, `ClearCaches`, `GetReviewerSettings`

### `server/channels/store/localcachelayer/role_layer.go`
To provide a caching wrapper for the Role store that improves performance by reducing database queries and handles cache invalidation.

**Key functions:** `LocalCacheRoleStore.handleClusterInvalidateRole`, `LocalCacheRoleStore.handleClusterInvalidateRolePermissions`, `LocalCacheRoleStore.Save`, `LocalCacheRoleStore.GetByName`, `LocalCacheRoleStore.GetByNames`

### `server/channels/store/localcachelayer/temporary_post_layer.go`
To provide a local caching mechanism for temporary posts, minimizing database access and handling cluster synchronization for cache invalidation.

**Key functions:** `handleClusterInvalidateTemporaryPosts`, `ClearCaches`, `InvalidateTemporaryPost`, `Save`, `Get`

### `server/channels/store/localcachelayer/user_layer.go`
To optimize user data retrieval and management through a multi-layered caching strategy with cluster-aware invalidation.

**Key functions:** `handleClusterInvalidateScheme`, `handleClusterInvalidateProfilesInChannel`, `handleClusterInvalidateAllProfiles`, `ClearCaches`, `InvalidateProfileCacheForUser`

### `server/channels/store/localcachelayer/user_layer_test.go`
To validate the caching logic, invalidation strategies, and data integrity of the User store in the local cache layer.

**Key functions:** `TestUserStore`, `TestUserStoreCache`, `TestUserStoreGetAllProfiles`, `TestUserStoreProfilesInChannelCache`

### `server/platform/services/cache/lru.go`
To provide a high-performance, thread-safe in-memory caching solution with LRU eviction and TTL support.

**Key functions:** `NewLRU`, `(*LRU).Purge`, `(*LRU).SetWithDefaultExpiry`, `(*LRU).SetWithExpiry`, `(*LRU).Get`

### `server/platform/services/cache/lru_test.go`
To validate the functionality, correctness, and performance characteristics of the LRU cache implementation.

**Key functions:** `TestLRU`, `TestLRUExpire`, `TestLRUMarshalUnMarshal`, `BenchmarkLRU`



**Key Files:**
  - `server/channels/store/localcachelayer/content_flagging.go`
  - `server/channels/store/localcachelayer/role_layer.go`
  - `server/channels/store/localcachelayer/temporary_post_layer.go`
  - `server/channels/store/localcachelayer/user_layer.go`
  - `server/channels/store/localcachelayer/user_layer_test.go`
  - `server/platform/services/cache/lru.go`
  - `server/platform/services/cache/lru_test.go`


### Platform Services

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Caching in Platform Services

### `server/platform/services/cache/provider_test.go`
To validate the creation, configuration, and lifecycle management of cache instances provided by the cache provider.

**Key functions:** `TestNewCache`, `TestNewCache_Striped`, `TestConnectClose`



**Key Files:**
  - `server/platform/services/cache/provider_test.go`


---
*Exported from ModernPath on 2026-03-24*
