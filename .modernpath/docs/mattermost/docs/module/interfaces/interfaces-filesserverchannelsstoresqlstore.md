# Interfaces: server/channels/store/sqlstore

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/sqlstore`

---

# Interfaces Documentation: `server/channels/store/sqlstore`

## Overview
The `server/channels/store/sqlstore` module provides the **Data Access Layer (DAL)** for the Mattermost Channels Core subsystem. It implements concrete persistence logic using **SQL (PostgreSQL)** to interface with the database.

This module acts as the integration point between the application's business logic and the underlying database. It exposes a set of Go interfaces (e.g., `store.UserStore`, `store.ChannelStore`) that define the contract for data operations, while abstracting the complexities of SQL query construction, connection management, and transaction handling.

## Core Database Protocols

### SQL Integration
The module integrates with the database using the following protocols and libraries:

*   **Driver:** `github.com/lib/pq` (PostgreSQL).
*   **Extensions:** `github.com/jmoiron/sqlx` for enhanced database handling.
*   **Query Builder:** `github.com/mattermost/squirrel` for type-safe, composable SQL query construction.
*   **Migrations:**
    *   `github.com/golang-migrate/migrate/v4` for standard schema migrations.
    *   `github.com/mattermost/morph` for advanced migration management.

### Connection & Execution Patterns
The module implements specific architectural patterns for database interaction:

*   **Master-Replica Pattern:** The `SqlStore` manages separate connections for the Master (write operations) and Replicas (read operations). Read operations are directed to replicas unless a specific write context is required.
*   **Wrapper Facade:** Database connections and transactions are wrapped using `sqlxDBWrapper` and `sqlxTxWrapper`. These implement the `sqlxExecutor` interface, adding standardized behavior:
    *   **Query Timeouts:** All queries execute within a configured timeout duration.
    *   **Tracing:** Integrated tracing support for query execution.
    *   **Parameter Rebinding:** Handles parameter formatting for different database drivers.
    *   **Error Checking:** Centralized error checking and wrapping.

### Transaction Management
Transactions are managed via the `sqlxExecutor` interface. Key integration points include:
*   `Beginx`: Starts a new transaction wrapped in `sqlxTxWrapper`.
*   `BeginXWithIsolation`: Starts a transaction with specific isolation levels.
*   **Finalization:** Uses deferred helper functions (e.g., `finalizeTransactionX`) to handle commit or rollback logic automatically.

## Store Interfaces (API Surface)

The module exposes its functionality through specific Store interfaces. The following are the key interfaces and their primary methods defined in the analyzed files.

### 1. Core Orchestration (`store.go`)
*   **Type:** `SqlStore`
*   **Purpose:** Central coordinator for database connections and sub-stores.
*   **Configuration API:**
    *   `New(...)`: Constructor initializing the store with functional options.
    *   `SkipMigrations()`: Option to skip database migrations.
    *   `DisableMorphLogging()`: Option to disable migration logging.
    *   `WithFeatureFlags(...)`: Option to inject feature flag callbacks.

### 2. User Management (`user_store.go`)
*   **Interface:** `store.UserStore`
*   **Implementation:** `SqlUserStore`
*   **Key Methods:**
    *   `InsertUsers`: Batch inserts user records.
    *   `Save`: Creates a new user (validates unique email/username).
    *   `Update`: Updates user details (enforces trusted update logic for sensitive fields like AuthData).
    *   `DeactivateGuests`: Deactivates users with the 'system_guest' role.
    *   `DeactivateMagicLinkGuests`: Deactivates Magic Link users and changes their role.

### 3. Channel Management (`channel_store.go`, `channel_store_categories.go`)
*   **Interface:** `store.ChannelStore`
*   **Implementation:** `SqlChannelStore`
*   **Key Methods:**
    *   `NewMapFromChannelMemberModel`: Converts model to DB map.
    *   `CreateInitialSidebarCategories`: Initializes default sidebar categories (Favorites, Channels, DMs).
    *   `MigrateFavoritesToSidebarChannels`: Migrates legacy favorite preferences.
    *   `CreateSidebarCategory`: Creates custom sidebar categories with sort ordering.

### 4. Post Management (`post_store.go`)
*   **Interface:** `store.PostStore`
*   **Implementation:** `SqlPostStore`
*   **Key Methods:**
    *   `Save`: Saves a single post.
    *   `SaveMultiple`: Saves posts in a transaction (handles thread metadata updates, burn-on-read logic).
    *   `ClearCaches`: Cache invalidation hook.

### 5. Team Management (`team_store.go`)
*   **Interface:** `store.TeamStore`
*   **Implementation:** `SqlTeamStore`
*   **Key Methods:**
    *   `Save`: Inserts a new team (validates unique name).
    *   `Update`: Updates an existing team (preserves CreateAt).

### 6. Thread Management (`thread_store.go`)
*   **Interface:** `store.ThreadStore`
*   **Implementation:** `SqlThreadStore`
*   **Key Methods:**
    *   `Get`: Retrieves a thread by Post ID.
    *   `GetThreadsForUser`: Retrieves paginated threads for a user with filtering (team, deleted, urgency).
    *   `GetTotalUnreadThreads`: Counts unread threads.
    *   `GetTotalUnreadMentions`: Counts unread mentions.
    *   `GetTotalUnreadUrgentMentions`: Counts unread urgent mentions.

### 7. Compliance (`compliance_store.go`)
*   **Interface:** `store.ComplianceStore`
*   **Implementation:** `SqlComplianceStore`
*   **Key Methods:**
    *   `Save`: Inserts a compliance job.
    *   `Update`: Updates a compliance job.
    *   `ComplianceExport`: Exports posts using cursor-based pagination (iterates channels then DMs).
    *   `MessageExport`: Initiates message export queries.

### 8. Webhooks (`webhook_store.go`)
*   **Interface:** `store.WebhookStore`
*   **Implementation:** `SqlWebhookStore`
*   **Key Methods:**
    *   `SaveIncoming`, `UpdateIncoming`, `DeleteIncoming`: CRUD for incoming webhooks.
    *   `GetIncomingByChannel`, `GetIncomingByTeam`: Retrieval by scope.
    *   `SaveOutgoing`, `GetOutgoing`: CRUD for outgoing webhooks.
    *   `GetOutgoingByChannel`, `GetOutgoingByTeam`: Retrieval by scope.

### 9. OAuth (`oauth_store.go`)
*   **Interface:** `store.OAuthStore`
*   **Implementation:** `SqlOAuthStore`
*   **Key Methods:**
    *   `SaveApp`, `UpdateApp`, `DeleteApp`: Manages OAuth applications.
    *   `GetAuthorizedApps`: Retrieves apps authorized by a user (joins with Preferences).
    *   `SaveAccessData`, `GetAccessData`, `RemoveAccessData`: Manages access tokens.
    *   `SaveAuthData`, `GetAuthData`: Manages authorization codes.

### 10. Jobs (`job_store.go`)
*   **Interface:** `store.JobStore`
*   **Implementation:** `SqlJobStore`
*   **Key Methods:**
    *   `Save`: Inserts a job.
    *   `SaveOnce`: Inserts a job only if no pending/in-progress job of the same type exists.
    *   `UpdateOptimistically`: Updates job status using optimistic locking.
    *   `GetAllByType`, `GetAllByStatus`: Querying jobs.

### 11. Drafts (`draft_store.go`)
*   **Interface:** `store.DraftStore`
*   **Implementation:** `SqlDraftStore`
*   **Key Methods:**
    *   `Upsert`: Inserts or updates a draft (ON CONFLICT on UserId/ChannelId/RootId).
    *   `GetDraftsForUser`: Retrieves active drafts.
    *   `DeleteOrphanDraftsByCreateAtAndUserId`: Cleanup of drafts pointing to deleted posts.

### 12. Property Values (`property_value_store.go`)
*   **Interface:** `store.PropertyValueStore`
*   **Implementation:** `SqlPropertyValueStore`
*   **Key Methods:**
    *   `Create`, `CreateMany`: Bulk creation.
    *   `Upsert`: Insert or update with conflict resolution on composite keys.
    *   `SearchPropertyValues`: Cursor-based search.
    *   `Delete`, `DeleteForTarget`: Soft deletes.

### 13. Access Control Policies (`access_control_policy_store.go`)
*   **Interface:** `store.AccessControlPolicyStore`
*   **Implementation:** `SqlAccessControlPolicyStore`
*   **Key Methods:**
    *   `Save`: Saves a policy (creates new revision, archives old).
    *   `Delete`: Deletes a policy (moves to history).
    *   `SetActiveStatus`: Updates active status.

### 14. Scheduled Posts (`scheduled_post_store.go`)
*   **Interface:** `store.ScheduledPostStore` (Inferred)
*   **Implementation:** `SqlScheduledPostStore`
*   **Key Methods:**
    *   `CreateScheduledPost`: Inserts a scheduled post.
    *   `GetPendingScheduledPosts`: Fetches posts due for processing.
    *   `UpdateOldScheduledPosts`: Marks past-due posts as failed.

### 15. Tokens (`tokens_store.go`)
*   **Interface:** `store.TokenStore`
*   **Implementation:** `SqlTokenStore`
*   **Key Methods:**
    *   `Save`: Persists a token.
    *   `ConsumeOnce`: Atomically deletes and returns a token.
    *   `Cleanup`: Deletes expired tokens.

### 16. Channel Member History (`channel_member_history_store.go`)
*   **Interface:** `store.ChannelMemberHistoryStore`
*   **Implementation:** `SqlChannelMemberHistoryStore`
*   **Key Methods:**
    *   `LogJoinEvent`, `LogLeaveEvent`: Records membership changes.
    *   `GetUsersInChannelDuring`: Retrieves members during a time range (with fallback logic).

### 17. Other Stores
*   **Content Flagging:** `SqlContentFlaggingStore` (Save/Get reviewer settings).
*   **Product Notices:** `SqlProductNoticesStore` (View/Clear notices).
*   **Channel Bookmarks:** `SqlChannelBookmarkStore` (Save/Update/Delete/Reorder bookmarks).
*   **Recap:** `SqlRecapStore` (Create/Read/Update/Delete recaps).
*   **Plugin:** `SqlPluginStore` (Key-value plugin configuration).
*   **Attributes:** `SqlAttributesStore` (User attributes).
*   **File Info:** `SqlFileInfoStore` (File metadata).
*   **Remote Cluster:** `SqlRemoteClusterStore` (Cross-instance comms).
*   **Scheme:** `SqlSchemeStore` (Permission schemes).
*   **Shared Channel:** `SqlSharedChannelStore` (Shared channel logic).
*   **Group:** `SqlGroupStore` (User groups).
*   **Post Priority:** `SqlPostPriorityStore` (Post priority settings).

## Error Handling Protocol
The module utilizes a standardized error handling strategy:
*   **Wrapping:** Errors are wrapped with context using `github.com/pkg/errors`.
*   **Specific Errors:** Returns specific store errors (e.g., `NewErrNotFound`, `NewErrInvalidInput`) for business logic failures.
*   **SQL Errors:** Checks for specific SQL states like `sql.ErrNoRows` or PostgreSQL error codes (e.g., `PGDupTableErrorCode`) to determine appropriate responses.

## Testing Integration
The module provides a specific integration point for testing via `store_test.go` and `sqlx_wrapper_test.go`:
*   **Interface:** `storetest.SqlStore`
*   **Implementation:** `StoreTestWrapper`
*   **Helpers:** `StoreTest`, `StoreTestWithSearchTestEngine`, `StoreTestWithSqlStore`.
*   **Protocol:** Manages parallel test execution and connection pooling for test isolation.


---

## Summary

# Interfaces Documentation: `server/channels/store/sqlstore`
