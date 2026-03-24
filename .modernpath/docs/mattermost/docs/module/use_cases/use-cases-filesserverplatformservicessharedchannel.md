# Use Cases: server/platform/services/sharedchannel

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/services/sharedchannel`

---

# Use Cases Documentation: Shared Channel Service

## Overview
The Shared Channel Service module enables the synchronization of channel data across distributed Mattermost clusters. It manages the business logic for sharing channels, inviting remote clusters, and keeping content (posts, users, reactions, attachments) consistent across different instances.

The module operates primarily as a background service handling synchronization workflows triggered by user actions (like sharing a channel) or system events (like a new post or a remote cluster reconnecting).

**User Roles & Personas:**
*   **Admin:** The only explicitly defined user role in the code. Admins are responsible for actions such as sharing channels and are the only users permitted to create posts or add reactions in channels that have been configured as read-only (evidenced in `service.go`).
*   **System/Service:** The module itself acts as an automated agent, processing synchronization tasks, handling invitations, and managing data consistency without direct user intervention for most operations.

---

## Key User Workflows & Business Processes

### 1. Establishing a Shared Channel
This workflow involves the initial setup of a channel to be shared with a remote cluster.

*   **Sharing a Local Channel:**
    *   An authorized user (likely an Admin) initiates the sharing process.
    *   The system executes `ShareChannel` (in `service_api.go`), which marks the local channel as shared and populates metadata (TeamId, Type, ShareName) from the local channel if not explicitly provided.
    *   **Validation:** The system checks if the channel is a Direct or Group message. If the feature flag `EnableSharedChannelsDMs` is disabled, these channels cannot be shared.
*   **Inviting a Remote Cluster:**
    *   The system sends an invitation via `InviteRemoteToChannel` (in `service_api.go` and `channelinvite.go`).
    *   **Validation:** The system ensures the channel originates locally (`Home=true`). Invitations cannot be sent for channels that originate from a remote.
    *   **Offline Handling:** If the remote cluster is offline, the invitation is stored as pending. If the remote is online, the invite is sent immediately.
*   **Receiving an Invitation (Remote Side):**
    *   The remote cluster receives the invite via `onReceiveChannelInvite` (in `channelinvite.go`).
    *   **Channel Creation:** If the channel does not exist locally, it is created based on the metadata in the invite message.
    *   **Read-Only Setup:** If the invitation specifies the channel as read-only, the system applies permission patches to restrict "CreatePost" and "AddReaction" for Guests and Members, leaving these rights only to Admins.
    *   **Conflict Handling:** If the invite refers to a previously deleted shared channel remote, the system restores the record. If the remote already exists and is confirmed, the new invite is ignored.

### 2. Synchronizing Channel Content
This workflow ensures that posts, reactions, and user statuses are propagated between clusters.

*   **Triggering Synchronization:**
    *   When a channel changes (e.g., new post), the system calls `NotifyChannelChanged` (in `sync_send.go`).
    *   A synchronization task is created and queued with a minimum delay (`NotifyMinimumDelay`) to allow for batching.
*   **Sending Data to Remote:**
    *   The system executes `syncForRemote` (in `sync_send_remote.go`).
    *   **Data Fetching:** The system fetches new or edited posts (`fetchPostsForSync`) and updated users (`fetchUsersForSync`) based on a cursor (timestamp) from the last sync.
    *   **Filtering:** Users are not synced back to the remote cluster they originated from.
    *   **Pagination:** Data is processed in batches (e.g., up to 100 posts per batch).
    *   **Auto-Invitation:** If a `SharedChannelRemote` record is not found but the remote has the `AutoInvited` flag set, the system automatically creates the record to invite the remote.
*   **Receiving Data from Remote:**
    *   The system processes incoming messages via `onReceiveSyncMessage` (in `sync_recv.go`).
    *   **Validation:** The system validates the message topic and ensures the target channel exists and is shared with the sender.
    *   **Processing:** The system upserts users, posts, reactions, and acknowledgements.
    *   **Global User Sync:** If the message is a global user sync, the system ensures no posts or statuses are included; only user data is processed.

### 3. Managing Channel Membership
This workflow handles the addition and removal of users in shared channels across clusters.

*   **Handling Local Membership Changes:**
    *   When a user is added or removed locally, `HandleMembershipChange` or `HandleMembershipBatchChange` is called (in `membership.go`).
    *   A task is queued to notify remote clusters.
    *   **Delta Sync:** When syncing all members for a reconnected remote (`SyncAllChannelMembers`), the system only syncs members updated after the `LastMembersSyncAt` timestamp.
    *   **Batching:** For large channels, members are processed and queued in batches to improve efficiency.
*   **Receiving Membership Changes:**
    *   The system processes incoming changes via `onReceiveMembershipChanges` (in `membership_recv.go`).
    *   **Security Validation:**
        *   The system verifies that the `RemoteID` of the user matches the `RemoteID` of the cluster sending the sync message. A remote cluster cannot add or remove users belonging to a different remote or local users.
        *   If a conflict exists (a newer change already in the store), the change is skipped.
    *   **Private Channel Logic:** When adding a user to a private channel, the system ensures the user is also added to the channel's associated team.

### 4. Synchronizing File Attachments
This workflow manages the transfer of files associated with posts.

*   **Sending Attachments:**
    *   The system checks if an attachment needs syncing via `shouldSyncAttachment` (in `attachment.go`), comparing the remote's last sync time with the file's update time.
    *   An upload session is created on the remote server, and file data is transferred asynchronously.
*   **Receiving Upload Requests:**
    *   The system handles requests via `onReceiveUploadCreate` (in `attachment.go`).
    *   **Validation:**
        *   File attachments must be enabled in the configuration.
        *   The requested file size must not exceed `MaxFileSize`.
        *   Only 'Attachment' type uploads are allowed.
        *   The channel must be shared with the requesting remote.

### 5. Processing Permalinks
This workflow ensures links within posts remain valid across different clusters.

*   **Outbound Processing:**
    *   Before sending a post to a remote, the system executes `processPermalinkToRemote` (in `permalink.go`).
    *   Standard permalinks (`/pl/`) are replaced with a shared marker (`/plshared/`).
    *   **Validation:** If a permalink points to a post in a *different* channel than the current one, it is not modified, and an ephemeral warning is sent to the user.
*   **Inbound Processing:**
    *   When receiving a post, the system executes `processPermalinkFromRemote`.
    *   The remote host and team name in the URL are replaced with the local SiteURL and local team name.

---

## Business Rules & Constraints

*   **Feature Flags:**
    *   Membership synchronization is only processed if the `EnableSharedChannelsMemberSync` feature flag is enabled.
    *   Direct Message (DM) channel sharing is restricted unless the `EnableSharedChannelsDMs` feature flag is enabled.
*   **Data Consistency:**
    *   **Conflict Resolution:** Membership changes are skipped if a conflicting change with a later timestamp exists in the store.
    *   **Delta Sync:** Bulk member synchronization relies on timestamps (`LastMembersSyncAt`). Removals that occurred while a remote was offline cannot be detected during bulk sync and rely on real-time events.
*   **Security & Authorization:**
    *   **Remote Ownership:** A remote cluster can only modify (add/remove) users that belong to it (matching `RemoteID`). It cannot modify local users or users from other remotes.
    *   **Home Cluster:** Invitations cannot be sent for channels that originate from a remote (`Home=false`).
    *   **Read-Only Channels:** In read-only shared channels, only Admins can create posts or add reactions.
*   **Operational Limits:**
    *   **Sync Limits:** The number of users synced per operation is limited to `MaxUsersPerSync`.
    *   **Retries:** Failed synchronization tasks are retried up to a maximum number of times (`MaxRetries`).
    *   **Task Deduplication:** Redundant updates to the same remote for multiple channels are filtered out to avoid duplicate work.

## Error Handling & Edge Cases

*   **Offline Remotes:** If a remote cluster is offline, sync data is not sent immediately. Pending invites are stored, and synchronization is triggered when the remote reconnects (`SendPendingInvitesForRemote`).
*   **Validation Failures:**
    *   Incoming sync messages are rejected if the topic is invalid or the channel is not shared with the sender.
    *   Upload requests are rejected if file size limits are exceeded or if the channel is not shared.
*   **Conflict Handling:** The system uses timestamps to detect and resolve conflicting membership changes without failing the entire batch operation.
*   **Soft Failures:** In some cases (e.g., failure to fetch a post for permalink processing), the system logs a warning but returns the original data to prevent data loss.


---

## Summary

# Use Cases Documentation: Shared Channel Service
