# Interfaces: server/channels/app/plugin_api_tests

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/plugin_api_tests`

---

# Interfaces Documentation: `server/channels/app/plugin_api_tests`

## Overview
This module provides a suite of manual test plugins designed to validate the integration points and behaviors of the Mattermost Plugin API. It focuses on verifying how plugins interact with HTTP connections, WebSocket sessions, configuration loading, and event hooks. The module acts as a test harness to ensure that specific API contracts—such as connection hijacking, protocol upgrades, and data propagation between hooks—are functioning as expected.

## HTTP Interfaces

### Standard HTTP Handling (`ServeHTTP`)
The module implements custom HTTP handlers to test low-level connection control and protocol upgrades.

**1. HTTP Connection Hijacking**
*   **Implementation:** `manual.test_http_hijack_plugin/main.go`
*   **Interface Method:** `Plugin.ServeHTTP`
*   **Protocol:** Raw TCP over HTTP Hijacking.
*   **Behavior:**
    *   The handler attempts to cast the `http.ResponseWriter` to the `http.Hijacker` interface.
    *   If successful, it seizes the underlying connection and buffered reader, bypassing standard HTTP handling.
    *   It writes a raw HTTP response directly to the connection and closes it.
*   **Error Handling:**
    *   If hijacking fails or writing to the connection fails, an error is logged via `mlog.Error`.
    *   Returns HTTP status code `500` if the response writer is still available for use.

**2. WebSocket Upgrade**
*   **Implementation:** `manual.test_http_upgrade_websocket_plugin/main.go`
*   **Interface Method:** `Plugin.ServeHTTP`
*   **Protocol:** WebSocket (via `gorilla/websocket`).
*   **Behavior:**
    *   Handles incoming HTTP requests and upgrades the connection to the WebSocket protocol.
    *   Enters a message loop to read JSON requests from the client.
    *   Parses incoming payloads into `model.WebSocketRequest` structures.
    *   Echoes responses containing the action and value back to the client.
*   **Error Handling:**
    *   Returns HTTP status code `500` if the connection upgrade fails.
    *   Terminates the message loop on read or write errors.

### Metrics Serving (`ServeMetrics`)
*   **Implementation:** `manual.test_serve_metrics_plugin/main.go`
*   **Interface Method:** `Plugin.ServeMetrics`
*   **Behavior:**
    *   Serves HTTP requests for metrics.
    *   Implements path-based routing logic:
        *   Requests to `/subpath` return the string `METRICS SUBPATH`.
        *   Requests to the root path return the string `METRICS`.
*   **Error Handling:**
    *   Logs errors via `mlog` if writing the response fails.
    *   Returns HTTP status code `500` on write failure.

## WebSocket Interfaces

### WebSocket Hooks
The module utilizes specific plugin hooks to intercept and validate WebSocket events and metadata.

**1. Session ID Propagation**
*   **Implementation:** `manual.test_websocket_session/main.go`
*   **Interface Method:** `Plugin.WebSocketMessageHasBeenPosted`
*   **Behavior:**
    *   Triggers when a WebSocket message is posted.
    *   Captures the WebSocket Session ID from the context.
    *   Sends the Session ID to an internal Go channel (`addrCh`) for synchronization.
*   **Integration:** Works in conjunction with `Plugin.MessageWillBePosted` to block post creation until the Session ID is received, verifying synchronization between WebSocket events and post hooks.

**2. Remote Address Extraction**
*   **Implementation:** `manual.test_websocket_remote_address/main.go`
*   **Interface Method:** `Plugin.WebSocketMessageHasBeenPosted`
*   **Behavior:**
    *   Extracts the client's remote address from the WebSocket request data (`req.Data`).
    *   Performs a type assertion on `req.Data[...]` to retrieve the address as a string.
    *   Passes the address to an internal channel for validation.
*   **Integration:** The address is subsequently retrieved by `Plugin.MessageWillBePosted` and returned as a rejection reason for the post, verifying the availability of connection metadata.

## Configuration Interfaces

### Configuration Lifecycle Hooks
The module tests the loading and validation of plugin configuration through standard lifecycle hooks.

*   **Implementations:**
    *   `manual.test_load_configuration_plugin/main.go`
    *   `manual.test_load_configuration_defaults_plugin/main.go`
*   **Interface Methods:**
    *   `OnConfigurationChange`: Triggered when configuration changes. Responsible for loading configuration into the plugin's state struct using `LoadPluginConfiguration`.
    *   `MessageWillBePosted`: Used as a validation trigger to assert that configuration values match expected constants.
*   **Validation Logic:**
    *   **Load Configuration Plugin:** Asserts `MyStringSetting` equals "str", `MyIntSetting` equals 32, and `MyBoolSetting` is true.
    *   **Defaults Plugin:** Asserts `MyStringSetting` equals "override", `MyIntSetting` equals 35, and `MyBoolSetting` is true.
*   **Error Handling:**
    *   Returns error strings from hooks to indicate test failures.
    *   Checks for errors returned by API calls during configuration loading.

## Internal Data Structures (for Interface Context)
While not external interfaces themselves, the following structures defined in `basic_config.go` are used to configure and validate the test environment:
*   **`BasicConfig`**: A struct containing test entity identifiers (IDs, names, emails) for channels, posts, teams, and users.
*   **`IsEmpty` Function**: A utility using reflection to validate that configuration objects or test fixtures are populated (not nil/zero).

## Dependencies
*   **External Libraries:**
    *   `github.com/gorilla/websocket`: Used for WebSocket protocol implementation in the upgrade test.
*   **Internal Mattermost Libraries:**
    *   `github.com/mattermost/mattermost/server/public/plugin`: Core plugin API interfaces.
    *   `github.com/mattermost/mattermost/server/public/model`: Data models (e.g., `WebSocketRequest`, `Post`).
    *   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging utilities.
*   **Standard Library:**
    *   `net/http`: HTTP server and client interfaces.
    *   `reflect`: Used for generic validation in test utilities.


---

## Summary

# Interfaces Documentation: `server/channels/app/plugin_api_tests`
