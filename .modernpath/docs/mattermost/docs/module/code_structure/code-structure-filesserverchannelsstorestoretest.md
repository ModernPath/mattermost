# Code Structure: server/channels/store/storetest

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store/storetest`

---

# Code Structure Documentation: `server/channels/store/storetest`

## Overview
This module serves as the comprehensive test suite for the **Data Access Layer** (DAL) within the Channels subsystem. It is structured to validate the persistence, retrieval, and business logic enforcement of various store implementations (e.g., SQL stores). The module ensures that data integrity constraints, complex queries, and lifecycle events are handled correctly across different entities such as Users, Posts, Channels, and Groups.

The module consists of **60 files** containing approximately **63,014 lines of code**, written entirely in **Go**.

## Directory Organization
The module follows a flat directory structure where files are organized by the entity or domain they test. The naming convention is strictly `[entity]_store.go`.

*   **Pattern:** One test file per store interface.
*   **Scope:** Each file typically contains a main test runner (`Test[Entity]Store`) and numerous private sub-tests (`test[SpecificOperation]`).

**Key Files (with full analysis available):**
*   `user_store.go`
*   `post_store.go`
*   `job_store.go`
*   `group_store.go`
*   `channel_store.go`
*   `channel_member_history_store.go`
*   `compliance_store.go`
*   `user_access_token_store.go`
*   `access_control_policy_store.go`
*   `role_store.go`
*   `autotranslation.go`
*   `shared_channel_store.go`
*   `bot_store.go`
*   `link_metadata_store.go`
*   `notify_admin_store.go`
*   `temporary_post_store.go`
*   `session_store.go`
*   `channel_store_categories.go`
*   `post_acknowledgements_store.go`
*   `property_field_store.go`
*   `thread_store.go`
*   `status_store.go`
*   `content_flagging_store.go`
*   `webhook_store.go`

**Additional Files (presence confirmed, details truncated):**
`team_store.go`, `scheme_store.go`, `plugin_store.go`, `emoji_store.go`, `property_value_store.go`, `retention_policy_store.go`, `reaction_store.go`, `draft_store.go`, `system_store.go`, `oauth_store.go`, `tokens_store.go`, `attributes_store.go`, `file_info_store.go`.

## Architectural Patterns

### 1. Table-Driven Tests
This is the dominant pattern across the module. Test functions define a slice of structs containing input parameters and expected results, iterating over them to execute the test logic.
*   **Evidence:** Explicitly listed as a pattern in `user_store.go`, `post_store.go`, `job_store.go`, `group_store.go`, `channel_store.go`, `channel_store_categories.go`, and many others.

### 2. Repository Pattern (Contract Testing)
The files act as contract tests for Store interfaces. They verify that the underlying implementation (e.g., `SqlStore`) adheres to expected behaviors without necessarily caring about the specific database engine, though some files check for specific SQL errors (e.g., `pq.Error` in `job_store.go`).
*   **Evidence:** `channel_store.go` explicitly lists "Repository Pattern (Store interface)" and "Interface-based Abstraction".

### 3. Cleanup / Setup Pattern
To ensure test isolation, files utilize helper functions to reset the database state before or after test execution.
*   **Examples:**
    *   `cleanupChannels` in `channel_store.go`
    *   `cleanupStatusStore` in `user_store.go`
    *   `cleanupStoreState` in `compliance_store.go`
    *   `tearDown` in `notify_admin_store.go`

### 4. Concurrency Testing
Specific stores include tests designed to verify thread safety and locking mechanisms.
*   **Evidence:** `job_store.go` uses "Concurrency Testing" and "Optimistic Locking" patterns. `channel_store_categories.go` includes `testSidebarCategoryConcurrentAccess` and `testSidebarCategoryDeadlock`.

### 5. Event Sourcing & Time-based Querying
Used for stores that track history or state changes over time.
*   **Evidence:** `channel_member_history_store.go` uses "Event Sourcing" and "Time-based Querying" patterns to track join/leave events.

## Key Components & Responsibilities

### Core Entity Stores
*   **`user_store.go`**:
    *   **Responsibility**: Validates user lifecycle, authentication (passwords, MFA), and analytics (active users, guests).
    *   **Key Functions**: `TestUserStore` (orchestrator), `testUserStoreSave` (uniqueness constraints), `testUserStoreUpdate`.
    *   **Constraints**: Enforces username/email uniqueness and team size limits.

*   **`post_store.go`**:
    *   **Responsibility**: Tests message persistence, threading (replies), soft deletes, and data synchronization.
    *   **Key Functions**: `TestPostStore`, `testPostStoreSave` (side effects on root posts), `testPostStoreGetPostsForExport`.
    *   **Constraints**: Saving a reply updates the root post's `ReplyCount` and `UpdateAt`.

*   **`channel_store.go`**:
    *   **Responsibility**: Manages channel CRUD, member management, and search.
    *   **Key Functions**: `TestChannelStore`, `testChannelStoreSave`, `testChannelStoreGetMembersWithCursorPagination`.
    *   **Helpers**: `channelToJSON`, `channelMemberToJSON` (debugging).

*   **`channel_store_categories.go`**:
    *   **Responsibility**: Tests sidebar category logic (Favorites, Channels, DMs).
    *   **Key Functions**: `TestChannelStoreCategories`, `testCreateInitialSidebarCategories`.
    *   **Logic**: Ensures channels are sorted alphabetically in Favorites and handles concurrent category creation.

*   **`thread_store.go`**:
    *   **Responsibility**: Validates thread metadata synchronization with posts.
    *   **Key Functions**: `TestThreadStore`, `testThreadStorePopulation` (verifies reply counts/participants).
    *   **Logic**: Deleting a root post deletes the associated thread record.

### Feature-Specific Stores
*   **`job_store.go`**:
    *   **Responsibility**: Tests background job persistence, pagination, and optimistic locking.
    *   **Key Functions**: `TestJobStore`, `testJobSaveOnce` (uniqueness under concurrency), `testJobUpdateOptimistically`.

*   **`session_store.go`**:
    *   **Responsibility**: Manages user session lifecycle, device IDs, and cleanup of expired sessions.
    *   **Key Functions**: `TestSessionStore`, `testSessionCleanup`, `testSessionUpdateDeviceId`.

*   **`bot_store.go`**:
    *   **Responsibility**: Validates bot record management and association with User records.
    *   **Key Functions**: `TestBotStore`, `makeBotWithUser` (fixture helper), `testBotStoreGetAll` (filtering orphaned bots).

*   **`compliance_store.go`**:
    *   **Responsibility**: Tests audit logs and message exports with filtering.
    *   **Key Functions**: `TestComplianceStore`, `testComplianceExport` (filtering by emails/keywords).

### Advanced Logic Stores
*   **`link_metadata_store.go`**:
    *   **Responsibility**: Handles caching of link previews (OpenGraph, images).
    *   **Key Logic**: `testLinkMetadataStoreHashCollisionHandling` ensures different URLs with the same hash don't overwrite data.

*   **`status_store.go`**:
    *   **Responsibility**: Manages user presence (Online, DND, Offline).
    *   **Key Logic**: `testUpdateExpiredDNDStatuses` verifies automatic reversion from DND.

*   **`property_field_store.go`**:
    *   **Responsibility**: Tests dynamic custom fields and attributes.
    *   **Key Logic**: Enforces uniqueness of field names within groups and auto-generates IDs for multiselect options.

## Dependencies

### Internal Dependencies
The module relies heavily on the core Mattermost model and store interfaces:
*   `github.com/mattermost/mattermost/server/public/model`: Data structures (e.g., `model.User`, `model.Post`, `model.Channel`).
*   `github.com/mattermost/mattermost/server/v8/channels/store`: The store interfaces being tested (e.g., `Store`, `UserStore`, `PostStore`).
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context handling.
*   `github.com/mattermost/mattermost/server/v8/channels/app/password/hashers`: Password hashing utilities.

### External Dependencies
*   **Testing Framework**:
    *   `github.com/stretchr/testify/assert`: Assertion library.
    *   `github.com/stretchr/testify/require`: Assertion library that fails immediately on error.
*   **Database/SQL**:
    *   `github.com/lib/pq`: PostgreSQL driver (specifically used in `job_store.go` for error checking).
    *   `github.com/jmoiron/sqlx`: Extensions for `database/sql`.
    *   `github.com/mattermost/squirrel`: SQL builder library.
*   **Data Structures**:
    *   `github.com/dyatlov/go-opengraph/opengraph`: Used in `link_metadata_store.go` for testing OpenGraph data types.

### Runtime Dependencies
*   Standard library: `context`, `database/sql`, `encoding/json`, `errors`, `fmt`, `math`, `sort`, `strings`, `sync`, `testing`, `time`.

## Code Organization & Layering

1.  **Test Layer**: All files reside in `storetest`. They import the `store` interfaces and `model` structs.
2.  **Abstraction Layer**: The tests interact with the `SqlStore` interface (evident in `channel_store.go`), allowing them to test generic SQL behavior rather than specific driver implementations, though driver-specific errors (like `pq.Error`) are occasionally checked.
3.  **Helper Layer**: Common logic is encapsulated in private helper functions (e.g., `makeBotWithUser`, `getNextLinkMetadataTimestamp`) to reduce code duplication and maintain test readability.

## Data Structures
The tests operate on standard `model` structs, but also define specific test-only structures or constants:
*   **Constants**: `DayMilliseconds`, `MonthMilliseconds` (in `user_store.go`).
*   **Test Options**: `BotGetOptions` (in `bot_store.go`) for filtering queries.
*   **Sorting Helpers**: `ByUserId` (in `status_store.go`) for sorting slices.


---

## Summary

# Code Structure Documentation: `server/channels/store/storetest`
