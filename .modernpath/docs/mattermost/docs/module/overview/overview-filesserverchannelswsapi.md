# Overview: server/channels/wsapi

**Tier:** module
**Angle:** overview
**Target:** `server/channels/wsapi`

---

# Overview: Channels WebSocket API Module

## Executive Summary
The `server/channels/wsapi` module functions as the WebSocket API layer for the Channels Core subsystem. Its primary role is to enable real-time communication between the server and clients by managing the lifecycle of WebSocket connections. The module provides the infrastructure to intercept incoming requests, perform necessary security and session checks, and delegate actions to specific handlers. It ensures that sensitive error details are sanitized before being sent to clients and that system resources are managed according to specific business rules, such as suppressing logs for routine health checks.

The module delivers value by supporting essential real-time features required for interactive collaboration. It handles the broadcasting of user presence information (such as typing indicators and online/away status), facilitates the retrieval of user status data, and maintains system health through ping/pong mechanisms. By processing notification acknowledgments, it also provides visibility into the delivery status of messages, aiding in system reliability monitoring.

## Business Purpose and Goals
Based on the code analysis, the business purpose of this module is to:
*   **Facilitate Real-Time Interaction:** Enable immediate updates regarding user activity (typing, status changes) without requiring client page refreshes.
*   **Ensure System Reliability:** Provide mechanisms for health checks (ping) and tracking notification delivery to ensure the communication channel is functioning correctly.
*   **Maintain Security and Stability:** Enforce permission checks for actions (e.g., verifying a user can post in a channel before allowing a typing indicator) and sanitize error messages to prevent information leakage.

## Key Capabilities and Features
The module implements the following capabilities, evidenced by the code logic:

*   **Real-Time User Events**
    *   **Typing Indicators:** Broadcasts when a user is typing in a channel, contingent upon the user having "CreatePost" permission and the platform not being in a "busy" state.
    *   **Active Status Updates:** Allows users to update their current status (e.g., online or away).
    *   **Session Extension:** Automatically extends a user's session expiry when they send a typing event.

*   **User Status Management**
    *   **Status Retrieval:** Provides endpoints to retrieve status information for all users or for a specific list of user IDs.

*   **System Operations**
    *   **Health Checks:** Responds to "ping" requests with server version and timestamp to verify connection health.
    *   **Notification Acknowledgments:** Processes client acknowledgments of received notifications, logging details and tracking metrics for delivery status and failure reasons.

*   **Connection Management**
    *   **Request Interception:** A wrapper layer handles session retrieval, logging (with specific suppression rules for "ping" actions), and error formatting.
    *   **Error Sanitization:** Automatically strips detailed error information from responses sent to clients to enhance security.

## Target Audience/Users
*   **Not explicitly documented** in the provided code analysis data.

## Business Domain Context
The module operates within the **Real-Time Communication and Collaboration** domain. It supports a messaging platform (specifically the Mattermost Channels Core) by managing the bidirectional flow of data required for features like presence awareness and live typing feedback.

## High-Level Architecture
The module follows a layered architecture centered around an `API` struct that aggregates the application instance and the WebSocket router.

*   **Bootstrap Layer:** The `API` struct and `Init` function serve as the entry point, constructing the context and registering specific handler modules.
*   **Infrastructure Layer:** A `webSocketHandler` struct acts as a wrapper/middleware. It intercepts all incoming WebSocket requests to handle cross-cutting concerns such as session retrieval, logging, and error sanitization before delegating to specific logic.
*   **Handler Modules:** Specific logic is encapsulated in distinct modules that register handlers for particular domains:
    *   **User Handlers:** Manage typing and status updates.
    *   **Status Handlers:** Manage status data retrieval.
    *   **System Handlers:** Manage pings and notification acknowledgments.

## Technology Stack Summary
*   **Language:** Go
*   **Core Protocol:** WebSocket (inferred from handler names and logic)
*   **Internal Frameworks:** Mattermost Channels Core (`app`, `platform`), Mattermost Public Model (`model`)

## Key Metrics or Scale Information
*   **Not determined from available code.** (Note: The code includes logic to *count* metrics for notification acknowledgments, but specific scale thresholds or performance metrics are not defined in the provided data).


---

## Summary

# Overview: Channels WebSocket API Module
