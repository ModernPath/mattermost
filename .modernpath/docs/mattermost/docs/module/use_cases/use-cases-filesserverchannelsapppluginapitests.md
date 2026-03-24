# Use Cases: server/channels/app/plugin_api_tests

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/plugin_api_tests`

---

# Use Cases Documentation: Plugin API Tests

## Module Overview
This module provides a suite of manual test plugins designed to validate specific behaviors and capabilities of the Mattermost Plugin API. It focuses on verifying core infrastructure features such as configuration loading, HTTP connection manipulation (hijacking and WebSocket upgrades), WebSocket context propagation (session IDs and remote addresses), and metrics serving.

**Note:** This module is part of the E2E Testing subsystem. The "User" in these workflows is typically an automated test harness or a developer triggering specific API hooks to verify system behavior.

## User Roles and Personas
*   **Not explicitly defined in code.** The module consists of test plugins without explicit role-based access control or user persona definitions. The workflows are driven by system events (configuration changes, HTTP requests, WebSocket messages) rather than direct user actions.

## Key User Workflows and Business Processes

### 1. Configuration Validation Workflow
This workflow verifies that the Plugin API correctly loads configuration data and makes it available to the plugin.

**Trigger:** Configuration changes or a message is posted.

**Process Flow:**
1.  The system triggers the `OnConfigurationChange` hook.
2.  The plugin loads the configuration into its internal state using `LoadPluginConfiguration`.
3.  A message is posted, triggering the `MessageWillBePosted` hook.
4.  The plugin validates the loaded configuration values against expected hardcoded constants.

**Variations:**

*   **Standard Configuration Loading** (`manual.test_load_configuration_plugin/main.go`)
    *   **Validation Rules:**
        *   `MyStringSetting` must equal `'str'`.
        *   `MyIntSetting` must equal `32`.
        *   `MyBoolSetting` must be `true`.
    *   **Error Handling:** If validation fails, the plugin returns an error string from the hook.

*   **Default Configuration Loading** (`manual.test_load_configuration_defaults_plugin/main.go`)
    *   **Validation Rules:**
        *   `MyStringSetting` must equal `'override'`.
        *   `MyIntSetting` must equal `35`.
        *   `MyBoolSetting` must be `true`.
    *   **Error Handling:** Validation failures are returned as error strings via the `MessageWillBePosted` hook.

### 2. HTTP Connection Manipulation Workflow
This workflow tests the plugin's ability to interact with low-level HTTP connections.

**Variations:**

*   **HTTP Connection Hijacking** (`manual.test_http_hijack_plugin/main.go`)
    *   **Trigger:** An HTTP request is received by the plugin.
    *   **Process:**
        1.  The `ServeHTTP` method attempts to cast the response writer to the `http.Hijacker` interface.
        2.  If successful, the plugin seizes the underlying TCP connection and buffered reader.
        3.  The plugin writes a raw HTTP response directly to the connection.
        4.  The connection is closed, bypassing standard HTTP server handling.
    *   **Error Handling:** If hijacking fails or writing to the connection fails, an error is logged, and an HTTP 500 status code is returned if the response writer is still available.

*   **WebSocket Upgrade** (`manual.test_http_upgrade_websocket_plugin/main.go`)
    *   **Trigger:** An HTTP request is received at the plugin's endpoint.
    *   **Process:**
        1.  The `ServeHTTP` method upgrades the HTTP connection to the WebSocket protocol using `gorilla/websocket`.
        2.  The plugin enters a loop to read JSON requests.
        3.  Incoming requests are parsed into `model.WebSocketRequest`.
        4.  The plugin echoes a response containing the `action` and `value` back to the client.
    *   **Termination:** The loop breaks on read/write errors or client disconnection.

### 3. WebSocket Context Propagation Workflow
This workflow verifies that connection metadata (specifically Session IDs and Remote Addresses) is correctly extracted from WebSocket events and propagated to other plugin hooks.

**Trigger:** A WebSocket message is posted.

**Process Flow:**
1.  The `WebSocketMessageHasBeenPosted` hook fires.
2.  The plugin extracts specific metadata (Session ID or Remote Address) from the request data.
3.  The metadata is sent via an internal Go channel.
4.  The `MessageWillBePosted` hook blocks until it receives the metadata from the channel.
5.  The workflow concludes by utilizing the received metadata (e.g., returning it as a rejection reason for the post).

**Variations:**

*   **Remote Address Extraction** (`manual.test_websocket_remote_address/main.go`)
    *   **Data Extracted:** Remote client address.
    *   **Synchronization:** Uses a string channel (`addrCh`) to pass the address between hooks.

*   **Session ID Propagation** (`manual.test_websocket_session/main.go`)
    *   **Data Extracted:** WebSocket Session ID.
    *   **Synchronization:** Uses a buffered channel to pass the session ID between hooks.

### 4. Metrics Serving Workflow
This workflow tests the `ServeMetrics` capability of the plugin API.

**Trigger:** An HTTP request is sent to the metrics endpoint.

**Process Flow:**
1.  The `ServeMetrics` method handles the request.
2.  The plugin inspects the request URL path.
3.  Based on the path, a specific string response is returned.

**Business Rules:**
*   If the request path is `/subpath`, return `'METRICS SUBPATH'`.
*   If the request path is not `/subpath`, return `'METRICS'`.

**Error Handling:** If writing the response fails, an error is logged, and an HTTP 500 status code is returned.

## Feature Descriptions (Test Infrastructure Perspective)

### Test Configuration Utilities
*   **File:** `basic_config.go`
*   **Description:** Provides a data structure (`BasicConfig`) to hold test entity IDs (Channels, Posts, Teams, Users) and a utility function (`IsEmpty`) to validate test fixtures.
*   **Validation Logic:**
    *   Collections (arrays, maps, slices) are empty if they have zero elements.
    *   Pointers are empty if nil or if their referenced value is empty.
    *   Other types are empty if they equal their zero value.

## Common Usage Patterns

*   **Hook-Based Validation:** A common pattern across configuration and WebSocket test files involves using the `MessageWillBePosted` hook as a validation checkpoint. This hook blocks or returns errors based on the state captured in other hooks (like `OnConfigurationChange` or `WebSocketMessageHasBeenPosted`).
*   **Channel Synchronization:** To verify asynchronous events (like WebSocket messages), the plugins use internal Go channels to pass data from an event hook (`WebSocketMessageHasBeenPosted`) to a synchronous hook (`MessageWillBePosted`), ensuring the data is present before the workflow proceeds.
*   **Reflection for Validation:** The `IsEmpty` utility in `basic_config.go` utilizes reflection to provide a generic way to check for zero values or empty collections across different data types.

## Edge Cases and Error Handling

*   **Connection Hijacking Failure:** The HTTP hijack plugin explicitly handles cases where the response writer cannot be hijacked or where the connection is invalid, logging errors and returning HTTP 500.
*   **Configuration Mismatch:** Configuration test plugins explicitly check for specific values and return error strings from hooks if the actual configuration does not match the expected hardcoded test values.
*   **WebSocket Upgrade Failure:** The WebSocket upgrade plugin returns an HTTP 500 status if the connection upgrade process fails.
*   **Type Assertion Safety:** The WebSocket remote address plugin relies on type assertions (e.g., `req.Data[...].(string)`) to extract data, though explicit error handling for failed assertions is not detailed in the summary.


---

## Summary

# Use Cases Documentation: Plugin API Tests
