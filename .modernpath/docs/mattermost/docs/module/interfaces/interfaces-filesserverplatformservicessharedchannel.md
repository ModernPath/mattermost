# Interfaces: server/platform/services/sharedchannel

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/sharedchannel`

---

# Interfaces Documentation: Shared Channel Service

**Module Path:** `server/platform/services/sharedchannel`
**Subsystem:** Platform Services
**Module Type:** Core

## Overview
The Shared Channel Service manages the synchronization of channel data (posts, users, memberships, attachments) between distributed Mattermost instances (remote clusters). It operates as a core platform service responsible for maintaining data consistency across shared channels via a push-based synchronization protocol.

The service exposes interfaces for managing the lifecycle of shared channels, handling incoming synchronization messages, and triggering outbound updates. It relies heavily on message passing via specific topics and integrates with the Remote Cluster Service for communication.

## Core Service Interfaces

The primary entry point for the service is the `Service` struct, which implements the following lifecycle and management interfaces defined in `service.go` and `service_api.go`.

### Lifecycle Management
*   **`NewSharedChannelService(server ServerIface, app AppIface, platform PlatformIface) (*Service, error)`**
    *   **Purpose:** Constructor to initialize the service, parsing the SiteURL from configuration.
    *   **Visibility:** Exported.
*   **`Start() error`**
    *   **Purpose:** Activates the service by registering listeners for remote cluster topics and cluster leader changes.
    *   **Behavior:** The service can only start if the Remote Cluster Service is active.
*   **`Shutdown() error`**
    *   **Purpose:** Deactivates the service by removing listeners and pausing operations.
*   **`Active() bool`**
    *   **Purpose:** Returns whether the service is currently active (running on the leader node).

### Channel Management API
These methods, defined in `service_api.go`, provide the programmatic interface for managing shared channel states.

*   **`ShareChannel(channel *model.Channel, sharedChannel *model.SharedChannel) (*model.SharedChannel, error)`**
    *   **Purpose:** Marks a local channel as shared. Defaults metadata (TeamId, Type, ShareName) to the local channel's values if not provided.
    *   **Constraint:** Direct and Group message channels cannot be shared if the `EnableSharedChannelsDMs` feature flag is disabled.
*   **`UpdateSharedChannel(sc *model.SharedChannel) (*model.SharedChannel, error)`**
    *   **Purpose:** Updates the details (display name, purpose, header) of an existing shared channel.
*   **`UnshareChannel(channelID string) (bool, error)`**
    *   **Purpose:** Unshares a channel by deleting the SharedChannels record and cleaning up remote records.
*   **`InviteRemoteToChannel(channelID string, remoteID string, opts ...InviteOption) error`**
    *   **Purpose:** Sends an invitation to a remote cluster to join a shared channel.
    *   **Constraint:** Invitations cannot be sent for channels that originate from a remote (Home=false).
    *   **Constraint:** Pending invites with options (like direct participants) are not supported for offline remotes.
*   **`UninviteRemoteFromChannel(channelID string, remoteID string) error`**
    *   **Purpose:** Removes a remote cluster's invitation/access.
    *   **Workflow:** If the last remote is uninvited, the channel is automatically unshared.

## Communication Protocols & Integration Points

### Message Topics (PubSub)
The service listens for and processes messages on specific topics to handle synchronization logic (evidenced in `sync_recv.go`).

*   **`TopicSync`**: Standard content synchronization (users, posts, reactions).
*   **`TopicChannelMembership`**: Membership add/remove events.
*   **`TopicGlobalUserSync`**: User profile updates not tied to a specific channel.

**Validation Rules:**
*   Sync messages are rejected if the topic is not one of the above.
*   Global user sync messages must not contain posts, reactions, or statuses.
*   A target channel must exist and be explicitly shared with the sending remote cluster for a sync message to be processed.

### Synchronization Protocol
The service uses a **push-based synchronization** mechanism with **cursor-based tracking** (described in `README.md` and `sync_send_remote.go`).

*   **Batching:** Content synchronization batches posts up to a maximum of 100 posts.
*   **Task Queue:** Sync tasks are queued with a delay (e.g., 2 seconds) after a local change occurs to allow for batching.
*   **Retries:** Failed synchronization tasks are retried up to a maximum number of times (`MaxRetries`).
*   **Cursor Management:** The `syncData` struct holds state required for a single synchronization operation, managing cursors to track progress.

### File Attachment Transfer
File synchronization is handled via a specialized upload session protocol (`attachment.go`).

*   **`Service.sendAttachmentForRemote`**: Creates an upload session on the remote server and transfers file data asynchronously.
*   **`Service.onReceiveUploadCreate`**: Handles incoming upload session requests.
    *   **Validation:** Requires file attachments to be enabled in config. Checks file size against `MaxFileSize`. Validates channel sharing status. Only allows 'Attachment' type uploads.

## Data Exchange Structures

### `channelInviteMsg`
Defined in `channelinvite.go`, this struct represents the payload for inviting a remote cluster to a channel.

*   **Fields:** `ChannelId`, `TeamId`, `ReadOnly`, `Name`, `DisplayName`, `Header`, `Purpose`, `Type`, `CreatorID`, `DirectParticipantIDs`, `DirectParticipants`.

### `syncData`
Defined in `sync_send_remote.go`, this struct holds all data and state required for a single synchronization operation.

*   **Purpose:** Encapsulates the cursor, posts, users, and metadata needed to sync with a specific remote.

## Event & Notification Interfaces

The service provides notification methods to trigger synchronization when local data changes. These are defined in `sync_send.go` and `membership.go`.

*   **`NotifyChannelChanged(channelID string)`**
    *   Triggers a sync task for a specific channel to all remote clusters after a minimum delay (`NotifyMinimumDelay`).
*   **`NotifyUserProfileChanged(userID string)`**
    *   Triggers sync tasks for all channels a user participates in. Filters out redundant updates for the same remote.
*   **`NotifyUserStatusChanged(userID string)`**
    *   Triggers status sync tasks.
    *   **Constraint:** Can be disabled via `DisableSharedChannelsStatusSync` configuration.
*   **`HandleMembershipChange(userID, channelID string, action string)`**
    *   Handles a single user membership change (add or remove) by queuing a sync task.
*   **`HandleMembershipBatchChange(members []*model.ChannelMember, channelID string, action string)`**
    *   Handles a batch of membership changes.

## Inbound Message Handlers

These methods process incoming data from remote clusters.

*   **`onReceiveSyncMessage(msg model.RemoteClusterMsg)`**
    *   Entry point for sync messages. Validates topic and payload before delegating to `processSyncMessage` or `processGlobalUserSync`.
*   **`onReceiveMembershipChanges(msg model.RemoteClusterMsg)`**
    *   Entry point for processing membership synchronization messages.
    *   **Validation:** Skips processing if `EnableSharedChannelsMemberSync` feature flag is disabled.
*   **`onReceiveChannelInvite(msg model.RemoteClusterMsg)`**
    *   Handles incoming channel invites. Creates the local channel if it doesn't exist.
    *   **Validation:** Rejects if the channel ID already exists locally and was not previously shared.

## Dependencies & Integrations

The service integrates with the following internal interfaces (defined in `service.go`):

*   **`ServerIface`**: Provides configuration, logging, metrics, and access to the Remote Cluster Service and Store.
*   **`AppIface`**: Provides application-level logic such as post creation, channel management, user addition, and ephemeral messaging.
*   **`PlatformIface`**: Provides cache invalidation for users and channels.
*   **`RemoteClusterService`**: Used to send messages to remote clusters and check online status.

## Security & Authorization Rules

*   **RemoteID Verification:** Users can only be added or removed from a shared channel if their `RemoteID` matches the `RemoteID` of the cluster sending the sync message (`membership_recv.go`).
*   **Local User Protection:** Remote clusters cannot add or remove local users (users with no `RemoteId`) from a channel.
*   **Cross-Remote Protection:** A remote cluster cannot modify a user that belongs to a different remote cluster.
*   **Conflict Resolution:** Membership changes are skipped if a conflicting change with a later timestamp exists in the store.


---

## Summary

# Interfaces Documentation: Shared Channel Service
