# Use Cases: server/platform/services/remotecluster

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/services/remotecluster`

---

This documentation describes the user-facing workflows and business processes facilitated by the `remotecluster` module, which implements the "Secured Connections" feature for inter-cluster communication in Mattermost.

## Overview
The Remote Cluster Service enables multiple Mattermost instances to communicate securely. From a user and business perspective, this allows for cross-cluster synchronization of data, such as user profile images, files, and topic-based messages, while maintaining connection health monitoring and leadership-aware processing.

## User Roles and Personas
**Not explicitly defined in code.**
The module operates primarily as a system-level service. While it facilitates actions triggered by users (like updating a profile image), the code does not define specific roles (e.g., Admin, Member) within these files.

## Key User Journeys and Workflows

### 1. Establishing a Secured Connection (Invitation Acceptance)
When a user (typically a system administrator) initiates a connection between two clusters, the system follows a specific confirmation workflow to ensure security.

*   **Accepting the Invitation:** The receiving cluster processes an invitation. For modern protocols (v2+), the system generates a new remote token to replace the invitation token.
*   **Configuration Storage:** The remote cluster configuration is saved to the local store.
*   **Confirmation:** The system sends a confirmation frame back to the originating site via HTTP.
*   **Initial Health Check:** Immediately upon successful confirmation, the system initiates the first "ping" to verify the connection is active.
*   **Error Handling:** If confirmation with the originating site fails, the system automatically deletes the saved remote cluster record to prevent "ghost" connections.

### 2. Synchronizing User Profile Images
When a user's profile image is updated, the system ensures the change is reflected across connected clusters.

*   **Asynchronous Upload:** The system enqueues a task to send the image so the user does not experience lag.
*   **Data Packaging:** The image is retrieved via a `ProfileImageProvider` and sent as a multipart form file (`profile.png`) to the remote cluster's API.
*   **Targeting:** The system constructs a specific URL using the User ID and the remote cluster's API suffix to ensure the image reaches the correct destination.

### 3. Cross-Cluster File Sharing
Users can share files across secured connections, managed asynchronously by the service.

*   **Task Enqueueing:** A file transfer task is created containing the `UploadSession` and `FileInfo`.
*   **Secure Transmission:** The file is read and transmitted via HTTP POST. The request includes `RemoteclusterId` and `RemoteclusterToken` headers for authentication.
*   **Performance Tracking:** The system records metrics for the duration of the file transfer.

### 4. Topic-Based Messaging and Broadcasting
The system allows for broadcasting information to multiple clusters or sending direct messages to a specific cluster based on "topics."

*   **Broadcasting:** A message can be sent to all remote clusters that have subscribed to a specific topic.
*   **Direct Messaging:** A message can be targeted to a single specific remote cluster.
*   **Ordering Guarantee:** The system ensures that messages for the same remote cluster are processed in the order they were sent using hash-based routing to specific worker channels.
*   **Listener Callbacks:** When a message is received, the system routes it to registered `TopicListeners`.

### 5. Connection Health Monitoring
The system automatically monitors the status of all secured connections to ensure reliability.

*   **Periodic Pings:** The system sends heartbeats (pings) at a configurable frequency (default: 1 minute).
*   **Status Tracking:** It tracks whether a cluster is "Online" or "Offline."
*   **State Change Notifications:** If a connection status flips (e.g., from Online to Offline), the system triggers a `ConnectionStateListener` to notify other parts of the application.
*   **Clock Skew Detection:** Pings include timestamps (`SentAt`) to calculate latency and clock skew between clusters.

## Business Process Flows

### Leadership-Aware Operations
In a clustered environment (High Availability), the service implements a leadership-aware process:
1.  **Leader Election:** The service listens for cluster leadership changes.
2.  **Active State:** Only the designated "Leader" node actively sends pings, processes the outbound message queue, and handles file/image transfers.
3.  **Pausing/Resuming:** If a node loses leadership, it pauses its background loops. If it gains leadership, it resumes operations.

### Invitation Token Rotation
To prevent unauthorized reuse of invitation tokens:
*   **Protocol v2+:** Upon confirmation, the system requires a `RefreshedToken`.
*   **Protocol v1:** If a refreshed token is not provided (older versions), the system generates a new token locally to invalidate the original invitation token.

## Usage Patterns

### Asynchronous Processing
Most user-initiated actions (sending messages, files, or images) follow an asynchronous pattern:
1.  Request is received.
2.  Task is enqueued in a buffered channel.
3.  A worker pool (default: 10 concurrent workers) processes the task.
4.  A callback function is executed to handle the result (success or failure).

### Security Sanitization
Before any incoming message is passed to internal listeners, the system sanitizes the remote cluster information to ensure sensitive tokens are not exposed to the rest of the application.

## Edge Cases and Error Handling

| Scenario | System Response |
| :--- | :--- |
| **Outbound Queue Full** | Returns a `BufferFullError` indicating the system has reached its capacity limit. |
| **Duplicate Confirmation** | Returns `RemoteClusterAlreadyConfirmedError` if an attempt is made to confirm a cluster that is already active. |
| **Plugin Offline** | If a ping is directed to a plugin that is unavailable, the system logs an `ErrPluginPingFail` and increments error metrics. |
| **Network Timeout** | File and message sends are governed by a `SendTimeout` (typically 1 minute). If exceeded, the task fails and the error is logged/reported via callback. |
| **Invalid Invitation** | If an invitation confirmation is received for a cluster that does not exist or is not in a "pending" state, the request is rejected. |
| **Token Reuse Attack** | The system prevents token reuse by rotating tokens during the confirmation process; subsequent attempts with the old token will fail. |
| **Listener Panic** | If a registered topic listener crashes (panics), the system recovers gracefully to prevent the entire Remote Cluster Service from failing. |
| **HTTP 500 from Remote** | If a remote cluster returns a server error during image or file sync, the system captures the error, logs it with context (Remote ID, User ID), and notifies the caller via callback. |

## Permission and Access Control Scenarios
*   **Authorized Pings:** The system only pings clusters that have a "confirmed" status.
*   **Header-Based Auth:** All outbound file transfers must include valid `RemoteclusterId` and `RemoteclusterToken` headers.
*   **Leadership Constraint:** Active communication is restricted to the cluster leader node to prevent duplicate message delivery.


---

## Summary

This documentation describes the user-facing workflows and business processes facilitated by the `remotecluster` module, which implements the "Secured Connections" feature for inter-cluster communication in Mattermost.
