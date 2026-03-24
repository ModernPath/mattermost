# Data Models: server/channels/wsapi

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/wsapi`

---

# Data Models Documentation: server/channels/wsapi

This document outlines the data structures, validation rules, and entity relationships within the `server/channels/wsapi` module, which handles WebSocket communication for the Channels Core subsystem.

## Overview

The `wsapi` module functions as a specialized transport layer, transforming WebSocket requests into application-level actions. From a data perspective, it primarily manages the lifecycle of WebSocket requests, enforces input validation for real-time events, and structures responses for client-side consumption.

## Data Structures

The following structures are explicitly defined within the module to manage the WebSocket API state and request handling.

### Entity Definitions

#### `API` (struct)
Defined in `server/channels/wsapi/api.go`. This structure serves as the primary container for the WebSocket API layer.
- **Fields:**
  - `App`: A reference to the application instance (internal dependency: `github.com/mattermost/mattermost/server/v8/channels/app`).
  - `WebSocketRouter`: A reference to the router responsible for dispatching WebSocket actions.

#### `webSocketHandler` (struct)
Defined in `server/channels/wsapi/websocket_handler.go`. This structure wraps specific handler functions to provide common middleware-like functionality.
- **Fields:**
  - `App`: Pointer to the application instance (`app.App`).
  - `handler`: A function signature representing the specific WebSocket action to be executed.

## Data Shapes and Types

The module uses standard Go types and external model references to define the shape of data entering and leaving the WebSocket handlers.

### Input Parameters
While full schemas are not provided, the following parameters are explicitly validated in the code:
- **Status Retrieval:** `user_ids` (Expected as a list/slice for `get_statuses_by_ids`).
- **User Typing:** `channel_id` (Required to broadcast typing indicators).
- **Notification Acknowledgment:** 
    - `status` (Required field).
    - `reason` (Required if `status` is not success).

### Response Structures
Responses are typically returned as `map[string]any`. Specific response shapes identified include:

#### Ping Response
Returned by the `ping` handler in `system.go`:
- `text`: String ("pong").
- `version`: Server version string.
- `server_time`: Current server timestamp.
- `node_id`: Empty string (as evidenced in `system.go`).

#### Error Data
Errors are returned as `*model.AppError`. The module explicitly uses:
- `NewInvalidWebSocketParamError`: For malformed or missing input.
- `NewServerBusyWebSocketError`: For rate-limiting or performance-related constraints.

## Data Validation Rules

The following validation logic is applied to data before processing:

| Action | Field | Rule | Location |
| :--- | :--- | :--- | :--- |
| `get_statuses_by_ids` | `user_ids` | Must be provided and cannot be empty. | `status.go` |
| `user_typing` | `channel_id` | Must be provided in the request parameters. | `user.go` |
| `websocket_notification_ack` | `status` | Must not be nil. | `system.go` |
| `websocket_notification_ack` | `reason` | Must not be nil if `status` is not "success". | `system.go` |
| WebSocket Requests | `action` | If action is "ping", logging is suppressed. | `websocket_handler.go` |

## Relationships

Based on the internal dependencies and struct definitions, the following relationships exist:

```mermaid
classDiagram
    class API {
        +App app
        +WebSocketRouter router
    }
    class webSocketHandler {
        +App app
        +HandlerFunc handler
    }
    class App {
        <<Internal Dependency>>
    }
    
    API --> App : aggregates
    webSocketHandler --> App : references
    API ..> webSocketHandler : initializes
```

- **API to App:** The `API` struct holds a direct reference to the application context to facilitate data retrieval across subsystems (User, Status, System).
- **webSocketHandler to App:** Every handler instance maintains a reference to the `App` to perform session retrieval and permission checks.

## Persistence and Caching

- **Database Schemas:** No database schemas or migration files are present in this module. Persistence is handled by the underlying `platform` and `app` layers.
- **Session Management:** The `webSocketHandler` performs session retrieval for each request. The `userTyping` action in `user.go` explicitly extends the current user's session expiry in the data store.
- **Caching Strategy:** No explicit caching logic is defined within the provided files.

## Security and Data Integrity

- **Data Sanitization:** The `ServeWebSocket` function in `websocket_handler.go` implements a security rule where detailed error information is stripped using `WipeDetailed()` before being sent to the client.
- **Authorization Constraints:** Data access for `user_typing` is constrained by the `CreatePost` permission for the specific `channel_id` provided in the request. Not determined from available code if other actions have similar granular permission checks within this specific module.


---

## Summary

# Data Models Documentation: server/channels/wsapi
