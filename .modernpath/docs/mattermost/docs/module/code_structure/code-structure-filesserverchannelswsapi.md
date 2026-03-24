# Code Structure: server/channels/wsapi

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/wsapi`

---

# Technical Architecture & Code Organization: server/channels/wsapi

This module implements the WebSocket API (WSAPI) layer for the Channels Core subsystem. It provides the infrastructure for handling real-time bidirectional communication, including request routing, session validation, and domain-specific event handling.

## Directory & File Structure

The module is organized into five Go files, separating infrastructure logic from functional API handlers:

- `api.go`: The central initialization and bootstrap point for the WebSocket API.
- `websocket_handler.go`: Core infrastructure providing middleware-like wrappers for WebSocket requests, error handling, and session management.
- `status.go`: WebSocket handlers for user status operations (e.g., fetching presence).
- `user.go`: WebSocket handlers for user-centric events (e.g., typing indicators, active status updates).
- `system.go`: WebSocket handlers for system-level operations (e.g., pings, notification acknowledgments).

## Module Organization & Naming Conventions

The module follows a **Layered Architecture** and **Bootstrap Pattern**:

1.  **Initialization**: The `API` struct in `api.go` acts as a facade and container for the application context and router.
2.  **Request Wrapping**: The `webSocketHandler` struct in `websocket_handler.go` serves as a **Middleware/Wrapper**. It intercepts raw requests to perform cross-cutting concerns like session retrieval and logging before delegating to domain handlers.
3.  **Domain Handlers**: Functional handlers are grouped by entity (User, Status, System) and follow a consistent registration pattern (e.g., `InitUser`, `InitStatus`).

## Key Components & Responsibilities

### API Container (`api.go`)
- **`API` struct**: Holds references to `app.App` and the WebSocket router.
- **`Init()`**: The entry point that constructs the API instance and triggers the registration of all sub-handlers (User, System, Status).

### WebSocket Infrastructure (`websocket_handler.go`)
- **`webSocketHandler` struct**: Contains the application instance and the specific handler function signature to be executed.
- **`ServeWebSocket`**: Manages the request lifecycle:
    - Performs authentication and session checks.
    - Implements specific logging rules (e.g., suppressing logs for 'ping' actions).
    - **Error Sanitization**: Uses `WipeDetailed()` to ensure sensitive error information is stripped before sending responses to clients.
- **Factory Functions**: `APIWebSocketHandler` creates new handler instances.

### Domain Handlers
- **Status Handler (`status.go`)**: Manages `get_statuses` and `get_statuses_by_ids` actions. Delegates data retrieval to the Platform Services layer.
- **User Handler (`user.go`)**: Manages `user_typing` and `user_update_active_status`. Implements **Permission Gatekeeping** (e.g., checking `CreatePost` permissions for typing indicators).
- **System Handler (`system.go`)**: Manages `ping` and `websocketNotificationAck`. Handles **Metrics Collection** for notification delivery tracking.

## Dependency Graph

### Internal Dependencies
The module relies heavily on other internal server packages:
- `github.com/mattermost/mattermost/server/v8/channels/app`: Core application logic.
- `github.com/mattermost/mattermost/server/v8/channels/app/platform`: Platform-level services.
- `github.com/mattermost/mattermost/server/public/model`: Data models and standardized error types (`AppError`).
- `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging infrastructure.
- `github.com/mattermost/mattermost/server/public/shared/request`: Request context management.

### External Dependencies
- `net/http`: Standard library for HTTP/WebSocket transport.
- `github.com/mattermost/mattermost/server/public/shared/i18n`: Internationalization for error messages.

## Code Patterns & Architectural Decisions

### Wrapper/Middleware Pattern
All WebSocket actions are wrapped by `webSocketHandler.ServeWebSocket`. This ensures that session validation and error formatting are applied consistently across all endpoints without duplicating logic in individual handlers.

### Error Handling Strategy
The module uses a standardized error response mechanism:
- Specific helper functions like `NewInvalidWebSocketParamError` and `NewServerBusyWebSocketError` generate consistent `model.AppError` objects.
- Security is enforced at the transport layer by stripping detailed error metadata before client delivery.

### Event Publishing
Handlers like `userTyping` integrate with the system's pub/sub mechanism to broadcast events across the cluster after validating permissions.

## Component Relationships

```mermaid
graph TD
    subgraph WSAPI_Module
        API_Init[api.go: Init] --> User_Init[user.go: InitUser]
        API_Init --> Status_Init[status.go: InitStatus]
        API_Init --> System_Init[system.go: InitSystem]
        
        WS_Handler[websocket_handler.go: ServeWebSocket]
    end

    subgraph Handlers
        User_Init --> userTyping
        Status_Init --> getStatuses
        System_Init --> ping
    end

    subgraph Infrastructure
        userTyping --> WS_Handler
        getStatuses --> WS_Handler
        ping --> WS_Handler
    end

    WS_Handler --> App[channels/app]
    WS_Handler --> Platform[channels/app/platform]
```

## Build Configuration & Tooling
- **Language**: Go
- **Subsystem**: Channels Core
- **Metrics**: Integrated with the application's metrics infrastructure in `system.go` for tracking notification acknowledgments.


---

## Summary

# Technical Architecture & Code Organization: server/channels/wsapi
