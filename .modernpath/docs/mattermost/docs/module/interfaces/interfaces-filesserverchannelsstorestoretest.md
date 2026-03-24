# Interfaces: server/channels/store/storetest

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/storetest`

---

# Interfaces Documentation: server/channels/store/storetest

This module provides a comprehensive suite of integration and contract tests for the Mattermost Data Access Layer (DAL). It defines the expected behavior, constraints, and protocols for the various "Store" interfaces that manage persistence across the system.

## Overview

The `storetest` module serves as the primary validation point for internal APIs (Go interfaces) used by the application logic to interact with the underlying database. While it does not expose public REST or GraphQL endpoints directly, it defines the communication protocols, data structures, and error-handling mechanisms used between the server's business logic and the persistence layer.

## Key Internal API Interfaces

The module tests several critical internal interfaces. These interfaces define the "contract" that any database implementation (e.g., PostgreSQL, MySQL) must fulfill.

### 1. User Store Interface
**Purpose:** Manages user lifecycle, authentication metadata, and search.
*   **Constraints:** Enforces uniqueness on emails and usernames.
*   **Integration Points:** Validates MFA settings, password updates (via `password/hashers`), and team member limits.
*   **Key Data Structures:** `model.User`, `model.UserSearch`.

### 2. Post Store Interface
**Purpose:** Handles message persistence, threading, and synchronization.
*   **Protocols:** 
    *   **Threading Logic:** Saving a reply must automatically update the root post's `ReplyCount` and `UpdateAt` timestamp.
    *   **Channel Sync:** Saving a post must update the channel's `LastPostAt` and `TotalMsgCount`.
*   **Data Export:** Provides interfaces for retrieving parents and replies for compliance and data migration.
*   **Key Data Structures:** `model.Post`, `model.Channel`.

### 3. Channel Store Interface
**Purpose:** Manages channel metadata, membership, and sidebar organization.
*   **Pagination Protocols:** 
    *   **Offset-based:** Standard `Page` and `PerPage` parameters.
    *   **Cursor-based:** Uses `LastMemberId` or `LastPostId` for efficient batching of large datasets.
*   **Analytics:** Provides interfaces for counting deleted channels by type and member counts by group.
*   **Key Data Structures:** `model.Channel`, `model.ChannelMember`, `model.SidebarCategory`.

### 4. Job Store Interface
**Purpose:** Manages background job persistence and concurrency.
*   **Concurrency Protocol:** Implements **Optimistic Locking** to handle concurrent job updates safely.
*   **Uniqueness:** The `SaveOnce` method ensures only one job of a specific type is saved under concurrent load.
*   **Key Data Structures:** `model.Job`.

### 5. Session Store Interface
**Purpose:** Manages user authentication sessions and device tracking.
*   **Lifecycle Protocols:** 
    *   **Cleanup:** Automated removal of expired sessions.
    *   **Device Updates:** Specific support for Apple (APNS) and React Native push notification device ID prefixes.
*   **Key Data Structures:** `model.Session`.

## Data Structures & Request Formats

The following structures represent the primary data exchange formats used across the store interfaces:

| Structure | Context | Key Fields |
| :--- | :--- | :--- |
| `model.Post` | Messaging | `Id`, `ChannelId`, `RootId`, `Message`, `ReplyCount` |
| `model.BotGetOptions` | Bot Management | `Page`, `PerPage`, `OwnerId`, `IncludeDeleted`, `OnlyOrphaned` |
| `model.NotifyAdminData` | Licensing | `UserId`, `RequiredPlan`, `RequiredFeature`, `Trial` |
| `model.PropertyField` | Metadata | `Id`, `GroupID`, `Name`, `Type`, `Attrs` |
| `model.LinkMetadata` | Link Previews | `URL`, `Timestamp`, `Type` (OpenGraph, Image) |

## Error Handling & Status Codes

The store interfaces utilize a standardized error-handling strategy to communicate state failures to the upper layers:

*   **`store.ErrNotFound`:** Returned via `errors.As` when a requested resource (User, Post, Channel, etc.) does not exist.
*   **`model.AppError`:** Used for higher-level validation failures (e.g., `model.group.display_name.app_error`).
*   **Constraint Violations:** Explicitly checks for duplicate email/username errors and team size limit reaches.
*   **Database Specific Errors:** The `JobStore` tests explicitly check for `pq.Error` (PostgreSQL) during concurrency and optimistic locking failures.

## Integration Points & Protocols

### External Service Integrations
*   **Database Drivers:** Integrates with SQL executors via the `SqlStore` and `SqlXExecutor` interfaces, abstracting specific driver implementations (PostgreSQL/MySQL).
*   **Search Indexing:** Provides batch retrieval interfaces (e.g., `GetPostsBatchForIndexing`, `GetChannelsBatchForIndexing`) designed for integration with search engines.

### Real-time & Event Protocols
*   **Channel Member History:** Implements an **Event Sourcing** pattern via `ChannelMemberHistoryStore` to track `Join` and `Leave` events for compliance auditing.
*   **Auto-Translation:** Determines feature enablement by intersecting `Channel.AutoTranslation` (boolean) and `ChannelMember.AutoTranslationDisabled` (boolean) flags.

### Concurrency Control
*   **Optimistic Locking:** Evidenced in `job_store.go` for updating job statuses.
*   **Atomic Consumption:** Evidenced in `tokens_store.go` for token lifecycle management.

## Dependencies
The module relies on the following internal and external integration points:
*   **Internal:** `github.com/mattermost/mattermost/server/public/model` (Core data models).
*   **Internal:** `github.com/mattermost/mattermost/server/v8/channels/store` (Interface definitions).
*   **External:** `github.com/stretchr/testify` (Assertion framework for contract validation).
*   **External:** `github.com/mattermost/squirrel` (SQL query building).
*   **External:** `github.com/lib/pq` (PostgreSQL driver specific error handling). Not determined from available code if other drivers are explicitly tested here.


---

## Summary

# Interfaces Documentation: server/channels/store/storetest
