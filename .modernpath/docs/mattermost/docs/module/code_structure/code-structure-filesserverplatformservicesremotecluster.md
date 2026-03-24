# Code Structure: server/platform/services/remotecluster

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/remotecluster`

---

# Code Structure Documentation: `server/platform/services/remotecluster`

## Module Overview
This module implements the **Remote Cluster Service**, a Go-based subsystem responsible for managing inter-cluster communication within the Mattermost platform. It provides a robust, leader-aware service for asynchronous message transmission, file transfers, and connectivity monitoring between distributed Mattermost instances.

The module is organized around a central `Service` struct that manages lifecycle, concurrency, and listener registration. It employs specific architectural patterns such as worker pools, hash-based routing for message ordering, and provider interfaces for data abstraction.

## Directory Structure
The module consists of 17 files (2529 lines of code) written primarily in Go, with architectural documentation in Markdown.

```
server/platform/services/remotecluster/
├── Core & Lifecycle
│   ├── service.go              # Main service implementation, interfaces, lifecycle management
│   ├── error.go                # Custom error types (BufferFullError)
│   ├── response.go             # Response data structures
│   └── README.md               # Architectural documentation
├── Sending Logic (Outbound)
│   ├── send.go                 # Worker pool, hash-based routing, task enqueueing
│   ├── sendmsg.go              # Message broadcasting, HTTP transmission
│   ├── sendfile.go             # File upload logic, ReaderProvider interface
│   └── sendprofileImage.go     # Profile image sync, ProfileImageProvider interface
├── Receiving Logic (Inbound)
│   ├── recv.go                 # Message routing, listener invocation, panic recovery
│   └── invitation.go           # Invitation acceptance, confirmation workflow
├── Monitoring
│   └── ping.go                 # Connectivity health checks, state change events
└── Tests
    ├── mocks_test.go           # Mock implementations (mockServer, mockApp)
    ├── service_test.go         # Listener management tests
    ├── send_test.go            # Broadcast message tests
    ├── ping_test.go            # Ping mechanism tests
    ├── recv_test.go            # Invitation confirmation tests
    └── sendprofileImage_test.go # Profile image sending tests
```

## Key Components

### 1. Service Core (`service.go`)
The central orchestrator for the remote cluster functionality.

*   **`Service` Struct**: Maintains the state of the service, including HTTP client, send channels, mutex locks, active status, and listener maps.
*   **Interfaces**:
    *   `ServerIface`: Abstraction for server-level dependencies (config, store, logging, metrics).
    *   `AppIface`: Abstraction for application-level logic (e.g., `OnSharedChannelsPing`).
    *   `RemoteClusterServiceIFace`: Contract definition facilitating mocking.
*   **Lifecycle Management**:
    *   `Start()`: Registers leader listeners and activates the service.
    *   `Shutdown()`: Deactivates service and stops background goroutines.
    *   `onClusterLeaderChange()`: Callback that triggers `resume()` or `pause()` based on leadership status.
*   **Configuration**:
    *   `MaxConcurrentSends`: Hardcoded limit of 10 concurrent send channels.
    *   `PingFreq`: Default ping interval set to 1 minute.

### 2. Outbound Communication Layer
The sending mechanism is split into a dispatcher (`send.go`) and specific payload handlers (`sendmsg.go`, `sendfile.go`, `sendprofileImage.go`).

*   **Dispatcher (`send.go`)**:
    *   **Pattern**: Worker Pool with Hash-based Routing.
    *   **`enqueueTask()`**: Routes tasks to specific channels using an FNV-32a hash of the Remote ID. This ensures all messages for a specific remote are processed sequentially by the same worker.
    *   **`sendLoop()`**: Worker goroutine processing tasks from a dedicated channel.
*   **Message Sending (`sendmsg.go`)**:
    *   **`BroadcastMsg()`**: Sends messages to all remote clusters matching a specific topic.
    *   **`SendMsg()`**: Sends a message to a specific remote cluster.
    *   **`sendFrameToRemote()`**: Executes the HTTP POST request.
*   **File & Image Sending**:
    *   **Strategy Pattern**: Uses `ReaderProvider` (files) and `ProfileImageProvider` (images) interfaces to abstract data retrieval.
    *   **`SendFile()` / `SendProfileImage()`**: Enqueue tasks for asynchronous processing.
    *   **`sendFileToRemote()` / `sendProfileImageToRemote()`**: Perform multipart HTTP uploads.

### 3. Inbound Communication Layer (`recv.go`)
Handles incoming data and routes it to registered handlers.

*   **`ReceiveIncomingMsg()`**: Routes incoming messages to listeners registered for the message topic. Includes panic recovery in callbacks to prevent listener crashes from affecting the service.
*   **`ReceiveInviteConfirmation()`**: Processes invitation confirmations, handles token invalidation (regeneration for v1, rotation for v2+), and updates connection states.

### 4. Monitoring & Health (`ping.go`)
Implements a Producer-Consumer pattern for health checking.

*   **`pingGenerator()`**: Produces ping tasks at a configured frequency.
*   **`pingEmitter()`**: Worker function that consumes tasks and executes pings.
*   **`PingNow()`**: Immediately pings a specific cluster and fires state change events if status flips.
*   **`pingRemote()`**: Performs the synchronous ping via plugin or HTTP, updating metrics and store.

### 5. Data Structures & Types

| File | Type | Description |
| :--- | :--- | :--- |
| `response.go` | `Response` | DTO containing Status, Err, and Payload (`json.RawMessage`). |
| `error.go` | `BufferFullError` | Error struct indicating the outbound task queue is at capacity. |
| `sendmsg.go` | `SendMsgResultFunc` | Callback type for message send results. |
| `sendfile.go` | `SendFileResultFunc` | Callback type for file send results. |
| `sendprofileImage.go` | `SendProfileImageResultFunc` | Callback type for profile image send results. |

## Architectural Patterns

### Leadership Awareness
The service is designed to operate only on the cluster leader.
*   **Mechanism**: The `Service` registers a listener via `AddClusterLeaderChangedListener`.
*   **Behavior**: If leadership is lost, `pause()` stops background loops. If gained, `resume()` starts them.

### Hash-Based Ordering
To preserve message order per remote cluster while allowing concurrent processing:
*   Tasks are hashed using `hash(remoteID)`.
*   The hash result determines which of the 10 send channels (`sendChannels`) receives the task.
*   This guarantees that `Remote A` always goes to `Channel 3`, ensuring sequential processing for `Remote A`.

### Listener / Observer Pattern
Used for both incoming messages and connection state changes.
*   **Topic Listeners**: Registered via `AddTopicListener`. Stored in a map keyed by topic string.
*   **Connection State Listeners**: Registered via `AddConnectionStateListener`. Notified via `fireConnectionStateChgEvent()`.

### Provider Pattern (Strategy)
Used for file and image operations to decouple retrieval logic from transmission logic.
*   `ReaderProvider`: Provides `io.ReadCloser` for file uploads.
*   `ProfileImageProvider`: Provides `[]byte` for profile images.

## Dependency Graph

### Internal Dependencies
The module relies heavily on the broader Mattermost server structure:
*   `github.com/mattermost/mattermost/server/public/model`: Core data models (e.g., `RemoteCluster`, `RemoteClusterMsg`).
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging interface.
*   `github.com/mattermost/mattermost/server/v8/channels/store`: Database persistence layer.
*   `github.com/mattermost/mattermost/server/v8/einterfaces`: Metrics and other extension interfaces.
*   `github.com/mattermost/mattermost/server/v8/platform/shared/filestore`: File storage utilities.

### External Dependencies
*   `github.com/stretchr/testify`: Testing framework (`assert`, `require`, `mock`).
*   `github.com/wiggin77/merror`: Error aggregation utility used in `sendmsg.go`.

### Runtime Dependencies (Standard Library)
*   `net/http`: Transport layer.
*   `encoding/json`: Serialization.
*   `context`: Cancellation and timeout management.
*   `sync`: Mutexes and WaitGroups.
*   `hash/fnv`: Hashing for routing.
*   `time`: Timers and durations.

## Code Visualization

```mermaid
classDiagram
    class Service {
        +ServerIface server
        +AppIface app
        +chan~sendTask~[] sendChannels
        +map~string~[]TopicListener topicListeners
        +Start() error
        +Shutdown() error
        +AddTopicListener(topic, callback) string
        -onClusterLeaderChange(isLeader bool)
        -resume()
        -pause()
    }

    class ServerIface {
        <<interface>>
        +Config() *model.Config
        +GetStore() store.Store
        +Log() *mlog.Logger
    }

    class AppIface {
        <<interface>>
        +OnSharedChannelsPing(remoteID string) bool
    }

    class SendLoop {
        +sendLoop(ctx, ch)
    }

    class Task {
        <<union>>
        sendMsgTask
        sendFileTask
        sendProfileImageTask
    }

    class PingLoop {
        +pingLoop()
        +pingGenerator()
        +pingEmitter()
    }

    class RecvHandler {
        +ReceiveIncomingMsg(msg) Response
        +ReceiveInviteConfirmation(frame) *RemoteCluster
    }

    Service --> ServerIface : uses
    Service --> AppIface : uses
    Service --> SendLoop : manages
    Service --> PingLoop : manages
    Service --> RecvHandler : uses
    SendLoop --> Task : processes
```

## Entry Points
*   **Construction**: `NewRemoteClusterService(server ServerIface, app AppIface)` in `service.go`.
*   **Activation**: `Service.Start()` in `service.go`.
*   **Public API (Sending)**:
    *   `SendMsg(ctx, remoteCluster, msg, callback)`
    *   `BroadcastMsg(ctx, msg, callback)`
    *   `SendFile(ctx, remoteCluster, info, provider, callback)`
    *   `SendProfileImage(ctx, remoteCluster, userID, provider, callback)`
*   **Public API (Receiving)**:
    *   `ReceiveIncomingMsg(remoteID, msg)`
    *   `ReceiveInviteConfirmation(remoteID, frame)`

## Build Configuration
*   **Status**: Not determined from available code (no `Makefile`, `go.mod`, or build scripts found in the provided file analysis data).


---

## Summary

# Code Structure Documentation: `server/platform/services/remotecluster`
