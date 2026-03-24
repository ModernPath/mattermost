# Interfaces: server/platform/services/remotecluster

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/remotecluster`

---

# Interfaces Documentation: Remote Cluster Service

This document describes the communication protocols, APIs, and integration points for the `remotecluster` module, which facilitates "Secured Connections" and inter-cluster communication between Mattermost instances.

## Overview

The Remote Cluster Service provides a leader-aware, asynchronous communication layer. It enables Mattermost clusters to exchange topic-based messages, synchronize user profile images, and transfer files. Communication is primarily conducted over HTTP/HTTPS using JSON payloads and multipart form data.

## Communication Protocols

### HTTP Transport
The service uses standard HTTP POST requests for all outbound communication to remote clusters.
*   **Payload Format:** JSON is used for messages, pings, and responses.
*   **Multipart Form Data:** Used specifically for profile image synchronization (`sendprofileImage.go`).
*   **Concurrency:** The service maintains a pool of 10 concurrent send channels (`MaxConcurrentSends`) to manage outbound traffic.
*   **Ordering:** Hash-based routing (using FNV-32a) ensures that all messages for a specific `RemoteID` are processed by the same worker to preserve message ordering (`send.go`).

### Authentication & Authorization
Authentication is handled via custom HTTP headers:
*   `RemoteclusterId`: The unique identifier of the sending cluster.
*   `RemoteclusterToken`: A secure token used to validate the connection.

**Token Management & Rotation:**
*   **Invitation v1:** Uses the token provided in the initial invite.
*   **Invitation v2+:** Generates a new remote token upon acceptance.
*   **Rotation:** Upon successful invitation confirmation, tokens are rotated or regenerated to prevent reuse attacks (`recv.go`, `recv_test.go`).

## Inbound Integration Points (Receiving)

These functions represent the entry points for data arriving from remote clusters.

### Message Reception
*   **Function:** `ReceiveIncomingMsg(msg *model.RemoteClusterMsg, remote *model.RemoteCluster)`
*   **Behavior:** 
    *   Sanitizes sensitive tokens from the remote cluster info.
    *   Routes the message to all `TopicListener` callbacks registered for the specific message topic.
    *   Implements panic recovery to prevent listener failures from crashing the service.
*   **Response:** Returns a `Response` object containing a status and optional error.

### Invitation Confirmation
*   **Function:** `ReceiveInviteConfirmation(remote *model.RemoteCluster, refreshedToken string)`
*   **Behavior:** 
    *   Validates that the cluster is not already confirmed.
    *   For Protocol v2+, updates the cluster with the `refreshedToken`.
    *   For Protocol v1, generates a new token to invalidate the original invite token.
    *   Initiates an immediate health check (ping).

## Outbound Integration Points (Sending)

### Message Broadcasting
*   **Function:** `BroadcastMsg(msg model.RemoteClusterMsg)`
*   **Behavior:** Asynchronously sends a message to all remote clusters subscribed to the message's topic.

### Direct Messaging
*   **Function:** `SendMsg(remote *model.RemoteCluster, msg model.RemoteClusterMsg, cb SendMsgResultFunc)`
*   **Behavior:** Enqueues a message for a specific remote cluster. Supports an optional callback to handle the delivery result.

### File Transfer
*   **Function:** `SendFile(remote *model.RemoteCluster, fileInfo *model.FileInfo, reader ReaderProvider, cb SendFileResultFunc)`
*   **Behavior:** 
    *   Asynchronously uploads file bytes to the remote cluster.
    *   Timeout: 1 minute (`SendTimeout`).
    *   Requires `RemoteclusterId` and `RemoteclusterToken` headers.

### Profile Image Synchronization
*   **Function:** `SendProfileImage(remote *model.RemoteCluster, userID string, provider ProfileImageProvider, cb SendProfileImageResultFunc)`
*   **Target URL:** `[RemoteCluster.SiteURL]/[userID]/image` (constructed via `sendprofileImage.go`).
*   **Format:** Multipart form with field name `image` and filename `profile.png`.

### Health Monitoring (Ping)
*   **Function:** `PingNow(remote *model.RemoteCluster)`
*   **Behavior:** Sends a health check frame (`RemoteClusterFrame`) to verify connectivity.
*   **Frequency:** Default is 1 minute (`PingFreq`).
*   **Metrics:** Tracks latency and clock skew.

## Data Structures & Formats

### Response Object
Used for all inter-cluster communication replies (`response.go`).
| Field | Type | Description |
| :--- | :--- | :--- |
| `Status` | `string` | Status of the request (e.g., `OK`). |
| `Err` | `string` | Error message if the request failed. |
| `Payload` | `json.RawMessage` | Arbitrary JSON data returned by the remote. |

### Remote Cluster Message
| Field | Type | Description |
| :--- | :--- | :--- |
| `Id` | `string` | Unique message identifier. |
| `Topic` | `string` | Routing key for the message. |
| `Payload` | `[]byte` | The actual data being transmitted. |

## Event Listeners

The service provides internal hooks for other modules to integrate with remote cluster events:

| Listener Type | Purpose |
| :--- | :--- |
| `TopicListener` | Triggered when a message with a specific topic is received. |
| `ConnectionStateListener` | Triggered when a remote cluster changes status (e.g., Online to Offline). |
| `ClusterLeaderChangedListener` | Triggered when the local cluster leadership changes; ensures only the leader processes outbound tasks. |

## Error Handling

*   **`BufferFullError`**: Returned when the outbound task queue (10 channels) is at capacity and the context is cancelled or times out (`error.go`).
*   **`ErrPluginPingFail`**: Specifically identifies failures when attempting to ping via a plugin-based transport.
*   **HTTP Status Validation**: The service explicitly checks for `HTTP 200 OK` for successful transmissions; other codes are treated as errors.
*   **Panic Recovery**: Inbound message listeners are wrapped in recovery logic to ensure service stability.


---

## Summary

# Interfaces Documentation: Remote Cluster Service
