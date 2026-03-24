# Data Models: server/platform/services/sharedchannel

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/services/sharedchannel`

---

# Data Models Documentation

## Module Overview
The `sharedchannel` module manages the synchronization of data between distributed Mattermost instances. From a data perspective, it relies on a set of persistence entities to track cluster connections, channel sharing states, and synchronization cursors. It utilizes various in-memory data structures to orchestrate the transmission of data (users, posts, attachments) and manage the lifecycle of synchronization tasks.

## Persistence Entities
The following entities represent the database schema or persistent data models used to track shared channel state. These are primarily referenced via the `model` package or described in architectural documentation.

### RemoteCluster
*   **Description:** Represents a connection between two Mattermost instances.
*   **Attributes:** Stores connection tokens and heartbeat status.
*   **Source:** `README.md`

### SharedChannel
*   **Description:** Represents a channel that is being shared across instances.
*   **Attributes:** Distinguishes between "Home" (local) and "Remote" channels.
*   **Source:** `README.md`

### SharedChannelRemote
*   **Description:** Acts as a junction table linking channels to remote clusters.
*   **Attributes:** Tracks synchronization cursors and invite status.
*   **Relationships:** Links `Channel` entities to `RemoteCluster` entities.
*   **Source:** `README.md`

### SharedChannelAttachments
*   **Description:** Tracks the synchronization state of file attachments.
*   **Usage:** Used to record when an attachment has been successfully synchronized to a remote cluster.
*   **Source:** `attachment.go` (referenced in `saveSharedAttachment` function)

### Channel
*   **Description:** The standard channel entity representing the channel being shared.
*   **Source:** `README.md`

### User
*   **Description:** The user entity, potentially representing synthetic users created from remote clusters.
*   **Source:** `README.md`

## Runtime Data Structures
These structures are defined within the module to manage state during processing, message passing, and task queuing.

### syncData
*   **File:** `sync_send_remote.go`
*   **Type:** `struct`
*   **Description:** Holds all data and state required for a single synchronization operation with a remote cluster.
*   **Usage:** Used to aggregate users, posts, and attachments before transmission.

### syncTask
*   **File:** `sync_send.go`
*   **Type:** `struct`
*   **Description:** Represents a task in the synchronization queue.
*   **Attributes:**
    *   `id`
    *   `channelID`
    *   `userID`
    *   `remoteID`
    *   `AddedAt`
    *   `existingMsg`
    *   `retryCount`
    *   `retryMsg`
    *   `schedule`
*   **Usage:** Manages the scheduling, retry logic, and deduplication of sync operations.

### channelInviteMsg
*   **File:** `channelinvite.go`
*   **Type:** `struct`
*   **Description:** The payload structure used when inviting a remote cluster to a channel.
*   **Attributes:**
    *   `ChannelId`
    *   `TeamId`
    *   `ReadOnly`
    *   `Name`
    *   `DisplayName`
    *   `Header`
    *   `Purpose`
    *   `Type`
    *   `CreatorID`
    *   `DirectParticipantIDs`
    *   `DirectParticipants`

### attachment
*   **File:** `sync_send_remote.go`
*   **Type:** `struct`
*   **Description:** Represents a file attachment associated with a post during the sync process.

### Service
*   **File:** `service.go`
*   **Type:** `struct`
*   **Description:** The main service struct managing shared channel synchronization state, listeners, and dependencies.

## Interfaces & Contracts
The module defines specific interfaces to abstract dependencies and facilitate testing.

### ServerIface
*   **File:** `service.go`
*   **Description:** Defines the contract for server-level interactions such as configuration access, leadership status, and store retrieval.

### PlatformIface
*   **File:** `service.go`
*   **Description:** Defines methods for cache invalidation for users and channels.

### AppIface
*   **File:** `service.go`
*   **Description:** Defines the contract for application-level logic including post creation, channel management, and ephemeral messaging.

### errNotFound
*   **File:** `service.go`
*   **Type:** `interface`
*   **Description:** An interface to check for store 'not found' errors without importing the store package directly.

## Types & Constants

### InviteOption
*   **File:** `channelinvite.go`
*   **Type:** Function type
*   **Description:** A function type that modifies a `channelInviteMsg`, used for the functional options pattern.

### MungUsernameSeparator
*   **File:** `util.go`
*   **Type:** `const`
*   **Description:** String constant used as a separator when generating unique usernames for remote users.

## Data Transformations
The module applies specific transformations to data structures before persistence or transmission.

*   **User Sanitization:** Before synchronizing a `User` object to a remote cluster, sensitive data is removed. This includes clearing passwords, auth data, resetting roles to 'system_user', and disabling marketing notifications (`sanitizeUserForSync` in `util.go`).
*   **Username Munging:** Usernames are modified to ensure uniqueness across clusters by combining the local username, remote cluster name, and a separator (`mungUsername` in `util.go`).
*   **Mention Transformation:** Remote user mentions in posts are converted to local username formats during synchronization (`fixMention` in `util.go`).


---

## Summary

# Data Models Documentation
