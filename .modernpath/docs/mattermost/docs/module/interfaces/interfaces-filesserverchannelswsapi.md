# Interfaces: server/channels/wsapi

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/wsapi`

---

# WebSocket API (wsapi) Interface Documentation

This document details the WebSocket-based communication interface for the Mattermost Channels Core subsystem, as defined in the `server/channels/wsapi` module.

## Overview

The `wsapi` module implements the WebSocket API layer, providing real-time communication between the client and the server. It manages the lifecycle of WebSocket requests, including session validation, permission checks, action routing, and standardized error response formatting.

## Protocol & Communication

- **Protocol:** WebSocket.
- **Entry Point:** The `API` struct (initialized via `Init`) aggregates the application instance and the `WebSocketRouter` to dispatch incoming messages to specific handlers.
- **Request Lifecycle:** Handled by `webSocketHandler.ServeWebSocket`, which performs:
    - Session retrieval and authentication checks.
    - Logging (suppressed for `ping` actions).
    - Handler delegation.
    - Error sanitization (removing detailed server information before responding to clients).

## WebSocket Actions (Endpoints)

The following actions are explicitly registered within the WebSocket router:

### Status Actions
Implemented in `status.go`:

| Action | Purpose | Parameters | Returns |
| :--- | :--- | :--- | :--- |
| `get_statuses` | Retrieves statuses for all users. | None | A map of user statuses. |
| `get_statuses_by_ids` | Retrieves statuses for specific users. | `user_ids` (Required, non-empty) | A map of statuses for requested IDs. |

### User Actions
Implemented in `user.go`:

| Action | Purpose | Business Rules / Constraints |
| :--- | :--- | :--- |
| `user_typing` | Broadcasts a typing indicator to a channel. | Requires `CreatePost` permission in the channel. Returns `Server Busy` error if the platform is under high load. Extends session expiry. |
| `user_update_active_status` | Updates the user's active state (e.g., online, away). | Based on provided request data. |

### System Actions
Implemented in `system.go`:

| Action | Purpose | Response Data |
| :--- | :--- | :--- |
| `ping` | Connection health check. | "pong" text, server version, server time, and an empty node ID. |
| `websocket_notification_ack` | Acknowledges receipt of a notification. | Processes `status` and `reason` fields for metrics and logging. |

## Request & Response Formats

### Standard Response Structure
Handlers generally return a `map[string]any` for successful responses and a `*model.AppError` for failures.

### Error Handling
The interface uses a standardized error mechanism:
- **Sanitization:** The `WipeDetailed()` method is called on errors before they are sent to the client to ensure sensitive server-side details are not leaked.
- **Standard Errors:**
    - `NewInvalidWebSocketParamError`: Returned when required parameters (like `user_ids`) are missing or malformed.
    - `NewServerBusyWebSocketError`: Returned when the system is unable to process requests due to load (e.g., during `user_typing`).

## Authentication & Authorization

- **Session Management:** Every WebSocket request (except those explicitly exempted) undergoes session retrieval.
- **Permission Gatekeeping:** Specific actions require explicit permissions. For example, the `user_typing` action validates that the user has the `CreatePost` permission for the target channel.
- **Hub Validation:** If the WebSocket Hub associated with a user cannot be located, the request is aborted immediately.

## Integration Points

### Internal Dependencies
- **Platform Services:** Handlers delegate data retrieval (like user statuses) to the Platform layer.
- **App Layer:** Integrates with `github.com/mattermost/mattermost/server/v8/channels/app` for session management and event publishing.
- **Metrics/Logging:** Uses `mlog` for server-side logging and an internal metrics system to track notification acknowledgments.

### External Dependencies
- **github.com/mattermost/mattermost/server/public/model:** Used for standard data structures and error types.
- **net/http:** Used for the underlying WebSocket connection lifecycle.

## Constraints & Rules
- **Logging Rule:** WebSocket requests with the action `ping` are not logged to minimize noise in server logs.
- **Validation Rule:** For `websocket_notification_ack`, if the `status` field is missing, the request is ignored. If the `reason` is missing and the status is not "success", reason-specific metrics are not processed.


---

## Summary

# WebSocket API (wsapi) Interface Documentation
