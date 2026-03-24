# Use Cases: server/channels/wsapi

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/wsapi`

---

This documentation describes the user workflows and business processes implemented in the `server/channels/wsapi` module. This module provides the WebSocket API layer for the Channels Core, enabling real-time interactions between clients and the server.

## Overview
The `wsapi` module facilitates real-time communication by handling incoming WebSocket requests. It manages session context, validates user permissions for specific actions, and standardizes how the system responds to real-time events such as typing indicators, status updates, and connection health checks.

## User Roles and Personas
**Not explicitly defined in code.**
While the code references "users" and "sessions," specific administrative or tiered roles are not defined within these files. Access is generally governed by the presence of a valid session and specific functional permissions (e.g., `CreatePost`).

## Key User Journeys and Workflows

### 1. Real-Time Presence Management
Users interact with the system to stay informed about the availability of their peers and to broadcast their own availability.

*   **Fetching User Statuses:** Users can request the current status (e.g., online, away) of all users or a specific subset of users.
    *   **Workflow:** The client sends a `get_statuses` or `get_statuses_by_ids` action. For specific IDs, the system validates that the `user_ids` parameter is provided and not empty.
*   **Updating Active Status:** Users can manually or automatically update their own status to reflect whether they are active or away.
    *   **Workflow:** The client sends a `user_update_active_status` action, which the `userUpdateActiveStatus` handler processes to update the user's state in the system.

### 2. Real-Time Interaction Feedback
Users receive and provide immediate feedback during conversations to enhance the messaging experience.

*   **Sending Typing Indicators:** When a user begins typing in a channel, a notification is broadcast to other members of that channel.
    *   **Workflow:** The client sends a `user_typing` action.
    *   **Business Rules:**
        *   **Permission Check:** The user must have the `CreatePost` permission for the target channel.
        *   **Server Load Management:** If the platform is in a "busy" state, typing indicators are disabled, and the system returns a `Server Busy` error.
        *   **Session Maintenance:** Successfully sending a typing event automatically extends the user's current session expiry.

### 3. Connection Health and Maintenance
The client maintains a persistent and healthy connection to the server.

*   **Connection Heartbeat (Ping):** The client periodically checks the health of the WebSocket connection.
    *   **Workflow:** The client sends a `ping` action.
    *   **Business Rules:** To reduce log noise, `ping` actions are explicitly excluded from standard request logging in `webSocketHandler.ServeWebSocket`. The system responds with a "pong" message, the server version, and the current server time.

### 4. Notification Feedback Loop
The client provides feedback to the server regarding the delivery of notifications.

*   **Acknowledging Notifications:** When a notification is received via WebSocket, the client sends an acknowledgment back to the server.
    *   **Workflow:** The client sends a `websocket_notification_ack` action. The server logs the status and reason for the acknowledgment and updates internal metrics to track notification delivery performance.

## Business Process Flows

### WebSocket Request Lifecycle
Every incoming WebSocket request follows a standardized processing pipeline implemented in `webSocketHandler.ServeWebSocket`:

1.  **Hub Verification:** The system checks if the WebSocket Hub is available for the user; if not, the request is aborted immediately.
2.  **Session Retrieval:** The system retrieves the user's session context.
3.  **Action Filtering:** If the action is a `ping`, logging is suppressed.
4.  **Handler Execution:** The request is routed to the specific handler (e.g., `user_typing`, `get_statuses`).
5.  **Error Sanitization:** If an error occurs, the system logs the full technical details for server-side diagnosis but executes `WipeDetailed()` to ensure the client receives only a sanitized error message for security purposes.

## Sequence Diagram: Typing Indicator Workflow

| User/Client | WebSocket Handler | Permission/App Layer |
| :--- | :--- | :--- |
| Send `user_typing` | | |
| | Validate Session & Hub | |
| | Check Server Busy State | |
| | | Check `CreatePost` Permission |
| | | Broadcast Event to Channel |
| | | Extend Session Expiry |
| Receive Success/Error | | |

## Edge Cases and Error Handling

*   **Invalid Parameters:** If a required parameter (like `user_ids` for status checks) is missing or malformed, the system returns a `NewInvalidWebSocketParamError`.
*   **Server Overload:** During high-load scenarios, non-essential real-time features like typing indicators are throttled, returning a `NewServerBusyWebSocketError`.
*   **Security/Information Leakage:** Detailed server-side errors are never sent to the client. The `WipeDetailed()` pattern ensures that only safe, high-level error information is transmitted over the WebSocket.
*   **Missing Notification Data:** In `websocketNotificationAck`, if the `status` field is missing or if a non-success status is reported without a `reason`, the process terminates early to avoid logging incomplete metric data.


---

## Summary

This documentation describes the user workflows and business processes implemented in the `server/channels/wsapi` module. This module provides the WebSocket API layer for the Channels Core, enabling real-time interactions between clients and the server.
