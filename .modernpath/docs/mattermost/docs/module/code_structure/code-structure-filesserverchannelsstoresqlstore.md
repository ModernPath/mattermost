# Code Structure: server/channels/store/sqlstore

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store/sqlstore`

---

# Code Structure Documentation: `server/channels/store/sqlstore`

## Module Overview
This module serves as the **Data Access Layer (DAL)** for the Channels subsystem, implemented entirely in **Go**. It provides SQL-based persistence for domain entities using a **Repository Pattern**. The module acts as the concrete implementation of the interfaces defined in the parent `store` package, abstracting raw database interactions behind structured store objects.

**Key Statistics:**
- **Language:** Go
- **Module Type:** Core
- **Total Files:** 131 (Analysis data covers 36 specific files)
- **Primary Database:** PostgreSQL (evidenced by `github.com/lib/pq` import and `PGDupTableErrorCode` checks).

---

## Core Architecture

### 1. Central Orchestration (`store.go`)
The `store.go` file acts as the root of the SQL subsystem.

*   **`SqlStore` Struct:** The central coordinator that manages database connectivity (master/replica), health monitoring, and schema migrations.
*   **`SqlStoreStores` Struct:** A container struct that aggregates references to all specific domain store implementations (e.g., `User`, `Channel`, `Post`, `Team`).
*   **Configuration:** Uses the **Functional Options Pattern** (type `Option`) for initialization, allowing configuration like `SkipMigrations` or `WithFeatureFlags` during instantiation.
*   **Connection Management:** Implements logic for managing read replicas and ensuring minimum database versions (PostgreSQL 14.0+).

### 2. Database Abstraction Layer (`sqlx_wrapper.go`)
This file provides low-level abstraction over the `sqlx` library to standardize database interactions.

*   **`sqlxExecutor` Interface:** A common contract implemented by both database connection wrappers and transaction wrappers, allowing store methods to run seamlessly on either.
*   **`sqlxDBWrapper` & `sqlxTxWrapper`:**
    *   Wrap `sqlx.DB` and `sqlx.Tx` respectively.
    *   Enforce **query timeouts** on all operations.
    *   Add **tracing** and standardized **error checking**.
    *   Handle parameter rebinding for different database drivers.
*   **`StoreTestWrapper`:** A specific adapter used in testing to expose the underlying executor.

---

## Domain Store Organization

The module is organized primarily by domain entity, with each entity typically having a dedicated `*_store.go` file.

### Naming Conventions
*   **Store Structs:** Prefixed with `Sql` (e.g., `SqlUserStore`, `SqlChannelStore`).
*   **Constructor Functions:** Named `newSql[Entity]Store` (e.g., `newSqlUserStore`), usually private/internal.
*   **Internal Data Structures:** Database-specific structs often mirror the domain model but include extra fields for joins or optimization (e.g., `channelMemberWithSchemeRoles`, `JoinedThread`).

### Key Domain Stores

| File | Struct | Primary Responsibility |
| :--- | :--- | :--- |
| `user_store.go` | `SqlUserStore` | User/Bot CRUD, authentication constraints (LDAP/SSO), role management. |
| `channel_store.go` | `SqlChannelStore` | Channel/ChannelMember persistence, complex role resolution (Scheme vs. Explicit). |
| `post_store.go` | `SqlPostStore` | Post persistence, transactional saves, thread metadata updates. |
| `team_store.go` | `SqlTeamStore` | Team/TeamMember persistence, scheme role resolution. |
| `thread_store.go` | `SqlThreadStore` | Thread metadata, membership, unread counts, complex filtering. |
| `draft_store.go` | `SqlDraftStore` | Draft upserts, cleanup of orphaned/empty drafts. |
| `compliance_store.go` | `SqlComplianceStore` | Compliance job persistence, cursor-based data export. |
| `property_value_store.go` | `SqlPropertyValueStore` | Key-value storage, bulk operations, soft deletes. |
| `access_control_policy_store.go`| `SqlAccessControlPolicyStore` | Policy versioning, immutable object pattern, history archiving. |
| `webhook_store.go` | `SqlWebhookStore` | Incoming/Outgoing webhook persistence, soft deletes. |
| `oauth_store.go` | `SqlOAuthStore` | OAuth apps, access tokens, and authorization codes. |
| `job_store.go` | `SqlJobStore` | Background job persistence, optimistic locking. |
| `tokens_store.go` | `SqlTokenStore` | System tokens (password reset, etc.), atomic consume-once. |

### Specialized/Supporting Stores
*   `channel_store_categories.go`: Handles user sidebar categories and migration of legacy favorites.
*   `channel_member_history_store.go`: Tracks join/leave events with fallback logic for historical data.
*   `scheduled_post_store.go`: Manages posts scheduled for future delivery.
*   `channel_bookmark_store.go`: Manages channel bookmarks and file attachment constraints.
*   `product_notices_store.go`: Tracks user view states for system notices.
*   `content_flagging_store.go`: Manages reviewer settings for flagged content.
*   `recap_store.go`: Handles recap and recap channel persistence.
*   `plugin_store.go`: Manages plugin key-value configuration.
*   `attributes_store.go`: Manages user attributes and subject data.
*   `file_info_store.go`: Manages file metadata.
*   `remote_cluster_store.go`: Manages remote cluster configurations.
*   `scheme_store.go`: Manages permission schemes.
*   `shared_channel_store.go`: Manages shared channel relationships.
*   `group_store.go`: Manages user groups and associations.
*   `post_priority_store.go`: Manages post priority settings.

---

## Architectural Patterns

### 1. Repository Pattern
Each `Sql[Entity]Store` struct implements a corresponding interface defined in the `github.com/mattermost/mattermost/server/v8/channels/store` package (e.g., `SqlUserStore` implements `store.UserStore`). This decouples the business logic from the SQL implementation.

### 2. Builder Pattern
The module heavily utilizes `github.com/mattermost/squirrel` to construct SQL queries dynamically.
*   Stores often initialize base `SelectBuilder` instances in their constructors (e.g., `SqlThreadStore.initializeQueries`).
*   Methods modify these builders or create new ones to add filters, joins, and pagination.

### 3. Data Mapper / Transformation
A distinct separation exists between database rows and domain models.
*   **Internal Structs:** Files define structs like `storeAccessControlPolicy` or `teamMemberWithSchemeRoles` that match the database schema or query results.
*   **Conversion Methods:** Methods like `ToModel`, `FromModel`, `toSlice`, and `NewMapFromChannelMemberModel` handle the mapping between these internal structs and the public `model` package entities.

### 4. Immutable Object & Versioning
*   **`access_control_policy_store.go`:** Implements a versioning system where policies are immutable. Saving an existing policy creates a new revision and archives the old one to a history table.

### 5. Optimistic Locking
*   **`job_store.go`:** Uses optimistic locking (`UpdateOptimistically`) to handle concurrent updates to job status, ensuring updates only occur if the expected status matches the database state.

### 6. Upsert & Soft Delete Patterns
*   **Upsert:** Used in `property_value_store.go` and `draft_store.go` to handle insert-or-update logic atomically (e.g., `ON CONFLICT` clauses).
*   **Soft Delete:** Used in `webhook_store.go` and `property_value_store.go` to mark records as deleted (setting `DeleteAt`) rather than removing them physically.

### 7. Master-Replica Pattern
*   The `SqlStore` manages both a master connection (for writes) and replica connections (for reads).
*   Stores typically route read operations to the replica and write operations to the master.

---

## Dependency Graph

### External Dependencies
*   **Database Drivers:** `github.com/lib/pq` (PostgreSQL), `database/sql`.
*   **ORM/Query Builder:** `github.com/jmoiron/sqlx`, `github.com/mattermost/squirrel`.
*   **Error Handling:** `github.com/pkg/errors`.
*   **Migrations:** `github.com/golang-migrate/migrate/v4`, `github.com/mattermost/morph/models`.
*   **Concurrency:** `golang.org/x/sync/errgroup`, `sync`, `sync/atomic`.

### Internal Dependencies
*   **Domain Models:** `github.com/mattermost/mattermost/server/public/model` (The canonical definition of entities).
*   **Store Interfaces:** `github.com/mattermost/mattermost/server/v8/channels/store` (The contracts this module implements).
*   **Shared Utilities:** `github.com/mattermost/mattermost/server/public/shared/mlog`, `github.com/mattermost/mattermost/server/public/shared/request`.
*   **Interfaces:** `github.com/mattermost/mattermost/server/v8/einterfaces` (For metrics and other pluggable behaviors).

### Mermaid Diagram: Component Relationships

```mermaid
classDiagram
    class SqlStore {
        +masterDb *sqlxDBWrapper
        +replicaDb *sqlxDBWrapper
        +stores SqlStoreStores
        +New() *SqlStore
    }

    class SqlStoreStores {
        +User *SqlUserStore
        +Channel *SqlChannelStore
        +Post *SqlPostStore
        +Team *SqlTeamStore
        +... *SqlXStore
    }

    class SqlUserStore {
        +store.Store
        +Save() *model.User
        +Update() *model.UserUpdate
    }

    class sqlxDBWrapper {
        +db *sqlx.DB
        +Get() error
        +Select() error
        +Exec() sql.Result
    }

    class sqlxTxWrapper {
        +tx *sqlx.Tx
        +Get() error
        +Select() error
        +Exec() sql.Result
    }

    class sqlxExecutor {
        <<interface>>
        +Get() error
        +Select() error
        +Exec() sql.Result
    }

    class model {
        <<package>>
        User
        Channel
        Post
    }

    class store_interfaces {
        <<package>>
        UserStore
        ChannelStore
        PostStore
    }

    SqlStore *-- SqlStoreStores : aggregates
    SqlStoreStores *-- SqlUserStore : contains
    SqlStoreStores *-- SqlChannelStore : contains
    SqlStoreStores *-- SqlPostStore : contains
    
    SqlUserStore ..|> store_interfaces : implements
    SqlUserStore --> SqlStore : uses (via embedding or reference)
    SqlStore --> sqlxDBWrapper : wraps
    
    sqlxDBWrapper ..|> sqlxExecutor : implements
    sqlxTxWrapper ..|> sqlxExecutor : implements
    
    SqlUserStore --> model : returns
```

---

## Error Handling & Transactions

### Error Wrapping
The module consistently uses `github.com/pkg/errors` to wrap database errors, adding context about the operation (e.g., "failed to get thread with id=%s"). Specific SQL errors like `sql.ErrNoRows` are checked to return custom store errors such as `NewErrNotFound`.

### Transaction Management
*   Transactions are handled using the `sqlxTxWrapper`.
*   A common pattern involves deferred finalization (e.g., `finalizeTransactionX`) to ensure transactions are rolled back on error or committed on success.
*   Complex operations (e.g., `SaveMultiple` in `post_store.go`, `SaveReviewerSettings` in `content_flagging_store.go`) explicitly manage transaction boundaries to ensure atomicity.

---

## Testing Infrastructure

*   **`store_test.go`:** Acts as the primary test harness.
    *   Defines `storeType` to aggregate configuration for different DB drivers.
    *   Manages connection pools (`getStoresFromPools`) for parallel test execution.
    *   Provides helper functions like `StoreTest`, `StoreTestWithSearchTestEngine`, and `StoreTestWithSqlStore` to run tests against specific store instances.
*   **`sqlx_wrapper_test.go`:** Specifically tests the wrapper logic, ensuring query timeouts and parameter parsing function correctly.

---

## Code Organization Details

### File Splitting Logic
*   **`channel_store.go` vs `channel_store_categories.go`:** Channel persistence is split. The main file handles core channels/members, while the categories file handles sidebar categories and migration logic.
*   **Transformation Logic:** Files like `channel_store.go` and `team_store.go` contain significant amounts of code dedicated to resolving roles (Scheme vs. Explicit) and transforming database rows into domain models.

### Schema Management
*   **`migrate.go`:** Handles the application of database schema migrations using the `morph` tool.
*   **`schema_dump.go`:** Provides utilities to extract and structure database schema metadata (tables, columns, indexes) directly from the PostgreSQL database.


---

## Summary

# Code Structure Documentation: `server/channels/store/sqlstore`
