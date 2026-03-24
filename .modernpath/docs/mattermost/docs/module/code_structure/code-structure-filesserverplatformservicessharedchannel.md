# Code Structure: server/platform/services/sharedchannel

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/sharedchannel`

---

# Code Structure Documentation: `server/platform/services/sharedchannel`

## 1. Module Overview

This module is a Go-based core service located within the Platform Services subsystem. It implements the logic for synchronizing shared channels across distributed Mattermost clusters. The module is organized around a central `Service` struct that coordinates synchronization tasks, manages channel invitations, and handles data transformation for remote clusters.

**Key Characteristics:**
- **Language:** Go (primary), Markdown (documentation), YAML (configuration).
- **Architecture:** Service-oriented with distinct separation between sending synchronization, receiving synchronization, membership management, and channel API operations.
- **Concurrency:** Utilizes goroutines for synchronization loops (`syncLoop`) and mutex locking for state management.
- **Testing:** High test coverage with table-driven tests, fuzz testing, and extensive use of mock interfaces (`ServerIface`, `AppIface`).

## 2. File Organization

The module consists of 20 files organized by functional responsibility.

### Core Service & Lifecycle
- **`service.go`**
  - Defines the main `Service` struct and core interfaces: `ServerIface`, `PlatformIface`, and `AppIface`.
  - Manages service lifecycle (`Start`, `Shutdown`, `Active`).
  - Handles cluster leadership changes (`onClusterLeaderChange`) to ensure only the leader processes sync tasks.

### Synchronization Engine (Outbound)
- **`sync_send.go`**
  - Implements the task queue system for outbound synchronization.
  - Defines the `syncTask` struct.
  - Contains the `syncLoop` goroutine and task scheduling logic (`NotifyChannelChanged`, `NotifyUserProfileChanged`).
- **`sync_send_remote.go`**
  - Handles the actual transmission of data to remote clusters.
  - Defines the `syncData` struct to hold state for a single sync operation.
  - Implements cursor-based pagination and data fetching (`fetchUsersForSync`, `fetchPostsForSync`).

### Synchronization Engine (Inbound)
- **`sync_recv.go`**
  - Entry point for incoming synchronization messages (`onReceiveSyncMessage`).
  - Orchestrates the processing of users, posts, and reactions.
  - Handles global user syncs (`processGlobalUserSync`).

### Membership Management
- **`membership.go`**
  - Manages the outbound synchronization of channel memberships.
  - Handles real-time changes (`HandleMembershipChange`) and bulk synchronization (`SyncAllChannelMembers`).
  - Implements delta synchronization and batching logic.
- **`membership_recv.go`**
  - Processes incoming membership changes (`onReceiveMembershipChanges`).
  - Implements conflict resolution (`checkMembershipConflict`) based on timestamps.

### Channel & Invitation Management
- **`service_api.go`**
  - Provides the public API for managing shared channels (`ShareChannel`, `UnshareChannel`, `UpdateSharedChannel`).
  - Manages the lifecycle of channel sharing and remote invitations.
- **`channelinvite.go`**
  - Handles the workflow for inviting remote clusters (`SendChannelInvite`, `onReceiveChannelInvite`).
  - Defines the `channelInviteMsg` struct and functional options pattern (`InviteOption`).

### Data Transformation & Utilities
- **`util.go`**
  - Provides data sanitization (`sanitizeUserForSync`) and transformation utilities.
  - Handles username "munging" (`mungUsername`) for uniqueness and mention fixing (`fixMention`).
- **`permalink.go`**
  - Transforms permalinks for cross-cluster compatibility (`processPermalinkToRemote`, `processPermalinkFromRemote`).
- **`attachment.go`**
  - Manages the synchronization of file attachments, including upload session creation and data transfer.

### Documentation & Configuration
- **`README.md`**
  - Architectural documentation detailing data structures (`RemoteCluster`, `SharedChannel`), API flows, and synchronization mechanisms (push-based, cursor-based).
- **`.mockery.yaml`**
  - Configuration for the `mockery` tool to generate mock interfaces.

### Testing
- **`mock_ServerIface_test.go`**: Auto-generated mock for `ServerIface`.
- **`mock_AppIface_test.go`**: Auto-generated mock for `AppIface`.
- **`membership_recv_test.go`**: Tests for membership reception logic.
- **`channelinvite_test.go`**: Tests for channel invitation logic.
- **`sync_recv_test.go`**: Tests for sync reception logic (e.g., user status).
- **`permalink_test.go`**: Tests for permalink transformation.
- **`util_test.go`**: Tests for utility functions, including fuzz testing for username generation.

## 3. Key Components & Responsibilities

### Structs
| Name | Location | Responsibility |
| :--- | :--- | :--- |
| **`Service`** | `service.go` | Central coordinator managing state, listeners, and dependencies for the shared channel service. |
| **`syncTask`** | `sync_send.go` | Represents a unit of work in the sync queue, containing IDs for channel, user, remote, and retry logic. |
| **`syncData`** | `sync_send_remote.go` | Holds all data and state (cursors, users, posts) required for a single synchronization operation with a remote cluster. |
| **`channelInviteMsg`** | `channelinvite.go` | Payload structure for channel invitations containing metadata (ChannelId, TeamId, ReadOnly, Name, etc.). |
| **`attachment`** | `sync_send_remote.go` | Represents a file attachment associated with a post being synced. |

### Interfaces
| Name | Location | Responsibility |
| :--- | :--- | :--- |
| **`ServerIface`** | `service.go` | Contract for server-level interactions (config, leadership, store, metrics). |
| **`AppIface`** | `service.go` | Contract for application-level logic (post creation, channel management, ephemeral messaging). |
| **`PlatformIface`** | `service.go` | Contract for cache invalidation (users, channels). |

### Key Functions
| Function | Location | Purpose |
| :--- | :--- | :--- |
| **`NewSharedChannelService`** | `service.go` | Constructor for the service. |
| **`Start` / `Shutdown`** | `service.go` | Lifecycle management. |
| **`syncLoop`** | `sync_send.go` | Background goroutine that processes the sync task queue. |
| **`syncForRemote`** | `sync_send_remote.go` | Orchestrates data fetching and transmission to a specific remote. |
| **`onReceiveSyncMessage`** | `sync_recv.go` | Entry point for processing incoming sync messages. |
| **`ShareChannel`** | `service_api.go` | Marks a local channel as shared. |
| **`SendChannelInvite`** | `channelinvite.go` | Manages the invitation process for remote clusters. |

## 4. Architecture Patterns

### Dependency Injection
The module relies heavily on interface injection to decouple the service logic from the underlying server and application implementations.
- **Evidence:** `service.go` defines `ServerIface`, `AppIface`, and `PlatformIface`. The `Service` struct holds references to these interfaces.

### Task Queue (Producer-Consumer)
Outbound synchronization is handled via an internal task queue to manage load and batching.
- **Evidence:** `sync_send.go` implements `addTask` to enqueue work and `syncLoop` (a goroutine) to consume tasks. The `syncTask` struct defines the work item.

### Cursor-based Pagination
Data synchronization with remote clusters uses cursors to track progress and ensure efficient data transfer.
- **Evidence:** `sync_send_remote.go` uses a `syncData` struct to manage cursors. `syncData.isCursorChanged` checks for progress.

### Mocking & Test Doubles
The module uses generated mocks to facilitate unit testing of complex business logic without external dependencies.
- **Evidence:** `mock_ServerIface_test.go` and `mock_AppIface_test.go` are generated by `mockery` (configured in `.mockery.yaml`). Test files like `membership_recv_test.go` use these mocks.

### Feature Flagging
Logic is gated behind specific feature flags to control behavior dynamically.
- **Evidence:** `membership_recv.go` checks `EnableSharedChannelsMemberSync`. `sync_recv.go` checks flags for global user syncs.

## 5. Dependency Graph

The module primarily depends on internal Mattermost packages and standard Go libraries.

```mermaid
graph TD
    subgraph "Internal Dependencies"
        A[server/public/model] --> B[sharedchannel]
        C[server/public/shared/mlog] --> B
        D[server/public/shared/request] --> B
        E[server/v8/channels/store] --> B
        F[server/v8/platform/services/remotecluster] --> B
        G[server/v8/einterfaces] --> B
        H[server/v8/platform/shared/filestore] --> B
        I[server/public/shared/i18n] --> B
    end

    subgraph "External Dependencies"
        J[github.com/stretchr/testify] --> B
        K[github.com/wiggin77/merror] --> B
    end

    subgraph "Runtime (Std Lib)"
        L[context] --> B
        M[encoding/json] --> B
        N[sync] --> B
        O[time] --> B
        P[net/url] --> B
        Q[regexp] --> B
    end

    B --> Z[Module: sharedchannel]
```

**Detailed Dependency Breakdown:**

- **`github.com/mattermost/mattermost/server/public/model`**: Used extensively across all files for core data structures (`User`, `Channel`, `Post`, `RemoteCluster`).
- **`github.com/mattermost/mattermost/server/v8/channels/store`**: Used for database interactions (`service_api.go`, `channelinvite.go`, `sync_send_remote.go`).
- **`github.com/mattermost/mattermost/server/v8/platform/services/remotecluster`**: Used for communicating with and managing remote clusters.
- **`github.com/stretchr/testify`**: Used in test files for assertions (`require`, `assert`) and mocking (`mock`).

## 6. Code Patterns

### Error Handling
- **Pattern:** Functions typically return `error` or `(*model.AppError, error)`.
- **Wrapping:** Errors are often wrapped with context using `fmt.Errorf` (e.g., in `sync_send_remote.go`).
- **Type Assertions:** Specific error types are checked using `errors.As` (e.g., in `util.go` to detect `ErrConflict` or `ErrNotFound`).

### Concurrency Control
- **Mutexes:** Used in `service.go` to protect shared state during leadership changes.
- **Goroutines:** The `syncLoop` in `sync_send.go` runs as a background goroutine.
- **Channels:** Used for signaling (e.g., `taskSignal` in `sync_send.go`).

### Data Sanitization
- **Pattern:** Before sending data to remote clusters, sensitive information is stripped.
- **Evidence:** `util.go` implements `sanitizeUserForSync` to clear passwords and auth data, and `sanitizeUserForSyncSafe` to avoid mutating original objects.

### Batch Processing
- **Pattern:** Operations are batched to improve efficiency, particularly for large channels.
- **Evidence:** `membership.go` implements `syncMembersInBatches` and `SyncAllChannelMembers` uses pagination logic. `sync_send_remote.go` batches posts (up to 100 per batch per README).


---

## Summary

# Code Structure Documentation: `server/platform/services/sharedchannel`
