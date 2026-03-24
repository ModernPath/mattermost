# Data Models: server/platform/services/remotecluster

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/services/remotecluster`

---

This document details the data structures, entities, and persistence patterns found in the `server/platform/services/remotecluster` module. This module facilitates inter-cluster communication through topic-based messaging, file transfers, and health monitoring.

## Data Entities and Structures

### Internal Service State
The core service is managed by a `Service` struct which maintains the operational state and configuration for remote cluster communication.

| Name | Type | Description |
| :--- | :--- | :--- |
| `Service` | `struct` | Contains server/app interfaces, HTTP client, send channels for the worker pool, mutexes for thread safety, and maps for topic/connection listeners. |

### Data Transfer Objects (DTOs)
These structures are used for network communication and response handling between clusters.

#### `Response`
Defined in `response.go`, this structure represents the standard response from a remote cluster endpoint.
- **Fields**:
    - `Status` (`string`): Indicates success or failure (compared against `ResponseStatusOK`).
    - `Err` (`string`): Contains error details if the status is not successful.
    - `Payload` (`json.RawMessage`): A flexible field for serialized JSON data.
- **Methods**:
    - `IsSuccess()`: Validates if the status matches the success constant.
    - `SetPayload(v any)`: Marshals an arbitrary structure into the `Payload` field.

#### `model.RemoteClusterFrame`
(Referenced in `invitation.go`, `ping.go`, `sendmsg.go`)
An envelope structure used to wrap messages, pings, or confirmation data for transmission.

#### `model.RemoteClusterMsg`
(Referenced in `send_test.go`)
Represents the actual message payload, including a unique ID and a topic for routing.

### Asynchronous Task Structures
The module uses a worker pool pattern. Tasks are encapsulated in the following internal structures before being queued for processing.

| Structure | File | Contained Data |
| :--- | :--- | :--- |
| `sendMsgTask` | `sendmsg.go` | `RemoteCluster`, `RemoteClusterMsg`, `SendMsgResultFunc` (callback). |
| `sendFileTask` | `sendfile.go` | `RemoteCluster`, `UploadSession`, `FileInfo`, `SendFileResultFunc` (callback). |
| `sendProfileImageTask` | `sendprofileImage.go` | `RemoteCluster`, `UserID`, `ProfileImageProvider`, `SendProfileImageResultFunc` (callback). |

### Error Structures
Defined in `error.go` to handle specific data-related failure states.
- **`BufferFullError`**: Includes a `Capacity` field (`int`) to report the limit of the outbound task queue when an enqueue operation fails.

## Relationships

The following diagram illustrates the relationships between the service, the internal task structures, and the external model entities managed by the system.

```mermaid
erDiagram
    SERVICE ||--o{ SEND_MSG_TASK : enqueues
    SERVICE ||--o{ SEND_FILE_TASK : enqueues
    SERVICE ||--o{ SEND_PROFILE_IMAGE_TASK : enqueues
    
    SEND_MSG_TASK }|--|| REMOTE_CLUSTER : targets
    SEND_FILE_TASK }|--|| REMOTE_CLUSTER : targets
    SEND_FILE_TASK }|--|| FILE_INFO : references
    SEND_PROFILE_IMAGE_TASK }|--|| REMOTE_CLUSTER : targets

    REMOTE_CLUSTER ||--o{ REMOTE_CLUSTER_FRAME : "sent via"
    REMOTE_CLUSTER_FRAME ||--|| REMOTE_CLUSTER_MSG : "contains (optional)"
```

## Data Validation and Constraints

The module enforces several constraints on data processing and transmission:

### Connection & Protocol Constraints
- **Max Concurrent Sends**: Hardcoded to `10` in `NewRemoteClusterService`.
- **Default Ping Frequency**: Set to `1 minute`.
- **Ping Recency**: In tests, `SentAt` timestamps must be within `60000ms` of the current time.
- **Send Timeout**: HTTP requests for file transfers are constrained by a `SendTimeout` of `1 minute`.

### Content Constraints
- **Profile Images**: Must be `128x128` pixels (defined in `sendprofileImage_test.go`).
- **Multipart Form**: Profile images must be sent with the field name `image` and filename `profile.png`.
- **Message Payload**: Broadcast messages must contain a non-empty payload.

### Security & Token Logic
- **Invitation Versioning**: 
    - Version 2+ invitations require the generation of a new remote token.
    - Version 1 invitations use the token from the invite for backwards compatibility.
- **Token Rotation**: Upon successful invitation confirmation, the system updates the `RemoteCluster` token. If a `RefreshedToken` is provided (v2+), it is used; otherwise, a new token is generated to invalidate the original invite token.

## Persistence Patterns

The module interacts with the system's `Store` for the following operations:

1.  **Remote Cluster Management**: 
    - **Acceptance**: Saves a new `RemoteCluster` record when an invitation is accepted.
    - **Confirmation**: Updates existing `RemoteCluster` records with confirmed status and rotated tokens.
    - **Cleanup**: Deletes the `RemoteCluster` record from the store if the confirmation HTTP request to the originating site fails.
2.  **Health Tracking**: Updates the `RemoteCluster` status and last ping timestamp in the database during the ping loop.
3.  **User Data Retrieval**: Fetches user details and profile image bytes (via `ProfileImageProvider`) for synchronization.

## Caching Strategies
The module maintains internal in-memory maps for:
- **Topic Listeners**: Mapping topic strings to `TopicListener` callback functions.
- **Connection State Listeners**: Mapping listener IDs to `ConnectionStateListener` callbacks.

These maps are protected by a `sync.RWMutex` to ensure thread-safe access during message routing. No evidence of a distributed cache (e.g., Redis) is present in the provided files.


---

## Summary

This document details the data structures, entities, and persistence patterns found in the `server/platform/services/remotecluster` module. This module facilitates inter-cluster communication through topic-based messaging, file transfers, and health monitoring.
