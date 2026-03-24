# Code Structure: server/channels/app/plugin_api_tests

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/plugin_api_tests`

---

# Code Structure Documentation: `server/channels/app/plugin_api_tests`

## Module Overview
This module serves as a container for End-to-End (E2E) testing components within the Channels subsystem. It is organized as a collection of manual test plugins and shared utility code designed to validate specific Plugin API behaviors, including HTTP handling, WebSocket communication, configuration loading, and metrics serving.

## Directory Structure
The module consists of a root-level utility file and multiple subdirectories, each containing a standalone test plugin.

```text
server/channels/app/plugin_api_tests/
├── basic_config.go
├── manual.test_http_hijack_plugin/
│   └── main.go
├── manual.test_http_upgrade_websocket_plugin/
│   └── main.go
├── manual.test_load_configuration_defaults_plugin/
│   └── main.go
├── manual.test_load_configuration_plugin/
│   └── main.go
├── manual.test_serve_metrics_plugin/
│   └── main.go
├── manual.test_websocket_remote_address/
│   └── main.go
└── manual.test_websocket_session/
    └── main.go
```

### Directory/File Explanations
*   **`basic_config.go`**: Root-level utility file providing shared data structures and helper functions for test configuration.
*   **`manual.test_*/`**: Each subdirectory represents a distinct manual test plugin. These directories contain the implementation logic (`main.go`) for specific API features.

## Module Organization & Naming Conventions

### Organization
The module follows a **Hub-and-Spoke** or **Shared Library** pattern:
*   **Shared Layer**: `basic_config.go` acts as a utility library.
*   **Test Implementation Layer**: The `manual.test_*` directories act as independent test executables.

### Naming Conventions
*   **Test Plugins**: Directories are named using the pattern `manual.test_<feature>_plugin`.
    *   Examples: `manual.test_http_hijack_plugin`, `manual.test_websocket_session`.
*   **Entry Points**: All plugin subdirectories contain a `main.go` file.
*   **Configuration Structures**: Local configuration structs are typically named `configuration` (lowercase) or `MyPlugin`.

## Key Components & Responsibilities

### Shared Utilities
*   **File**: `basic_config.go`
    *   **`BasicConfig` (struct)**: Holds test entity data including IDs and names for Channels, Posts, Teams, and Users.
    *   **`IsEmpty` (function)**: A generic utility using reflection to determine if an object is empty (handling nil, collections, pointers, and zero values).

### Test Plugins
Each plugin implements the `MattermostPlugin` interface and specific hooks to test API capabilities.

| Plugin Directory | Key Struct | Key Functions | Responsibility |
| :--- | :--- | :--- | :--- |
| `manual.test_http_hijack_plugin` | `Plugin` | `ServeHTTP`, `main` | Tests HTTP connection hijacking via `http.Hijacker`. |
| `manual.test_load_configuration_plugin` | `configuration`, `MyPlugin` | `OnConfigurationChange`, `MessageWillBePosted`, `main` | Validates `LoadPluginConfiguration` and `GetPluginConfig` APIs. |
| `manual.test_load_configuration_defaults_plugin` | `configuration`, `MyPlugin` | `OnConfigurationChange`, `MessageWillBePosted`, `main` | Validates loading of default configuration values. |
| `manual.test_websocket_remote_address` | `Plugin` | `MessageWillBePosted`, `WebSocketMessageHasBeenPosted`, `main` | Tests extraction of remote client addresses from WebSocket requests. |
| `manual.test_serve_metrics_plugin` | `Plugin` | `ServeMetrics`, `main` | Tests the `ServeMetrics` hook and path-based routing. |
| `manual.test_websocket_session` | `Plugin` | `MessageWillBePosted`, `WebSocketMessageHasBeenPosted`, `main` | Tests WebSocket session ID propagation and synchronization. |
| `manual.test_http_upgrade_websocket_plugin` | `Plugin` | `ServeHTTP`, `main` | Tests upgrading HTTP connections to WebSocket using `gorilla/websocket`. |

## Dependency Graph

### Internal Dependencies
Components within this module rely on the following internal Mattermost packages:

*   `github.com/mattermost/mattermost/server/public/plugin`: Used by **all** plugin files to implement the plugin interface.
*   `github.com/mattermost/mattermost/server/public/model`: Used by plugins requiring access to data models (e.g., `model.Post`, `model.WebSocketRequest`).
    *   Used by: `manual.test_load_configuration_plugin`, `manual.test_load_configuration_defaults_plugin`, `manual.test_websocket_remote_address`, `manual.test_websocket_session`, `manual.test_http_upgrade_websocket_plugin`.
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Used for logging errors.
    *   Used by: `manual.test_http_hijack_plugin`, `manual.test_serve_metrics_plugin`.
*   `github.com/mattermost/mattermost/server/v8/channels/app/plugin_api_tests`: Indicates a dependency on the shared utilities within this module (likely `basic_config.go`).
    *   Used by: `manual.test_load_configuration_plugin`, `manual.test_load_configuration_defaults_plugin`.

### External Dependencies
*   `github.com/gorilla/websocket`: Used for WebSocket upgrader functionality.
    *   Used by: `manual.test_http_upgrade_websocket_plugin`.

### Runtime Dependencies (Standard Library)
*   `reflect`: Used for generic type checking in `basic_config.go`.
*   `net/http`: Used for HTTP handling in hijack, metrics, and upgrade plugins.
*   `encoding/json`: Used for JSON parsing in the WebSocket upgrade plugin.
*   `fmt`: Used for string formatting in the configuration plugin.

## Entry Points
The module contains multiple entry points, corresponding to the `main` function in each test plugin subdirectory:
1.  `manual.test_http_hijack_plugin/main.go`
2.  `manual.test_load_configuration_plugin/main.go`
3.  `manual.test_load_configuration_defaults_plugin/main.go`
4.  `manual.test_websocket_remote_address/main.go`
5.  `manual.test_serve_metrics_plugin/main.go`
6.  `manual.test_websocket_session/main.go`
7.  `manual.test_http_upgrade_websocket_plugin/main.go`

## Build Configuration & Tooling
*   **Status**: Not determined from available code. (No `Makefile`, `go.mod`, or build scripts were present in the provided file analysis data).

## Code Patterns & Architectural Decisions

### 1. Plugin Hook Pattern
Almost all files utilize the standard Mattermost plugin hook pattern.
*   **Implementation**: Structs embed `MattermostPlugin` and implement interface methods such as `OnConfigurationChange`, `MessageWillBePosted`, `ServeHTTP`, and `WebSocketMessageHasBeenPosted`.

### 2. Synchronization via Channels
Plugins testing asynchronous events (WebSocket) use Go channels for synchronization.
*   **Example**: `manual.test_websocket_session` and `manual.test_websocket_remote_address` define channels (e.g., `addrCh`) inside their Plugin structs. The `MessageWillBePosted` hook blocks on a receive from this channel, while `WebSocketMessageHasBeenPosted` sends data to it. This ensures test execution order.

### 3. Reflection for Generic Utilities
The `basic_config.go` file uses the `reflect` package to implement a generic `IsEmpty` function. This abstracts the logic for checking emptiness across various types (collections, pointers, primitives) without requiring specific type assertions.

### 4. Middleware/Connection Hijacking
The `manual.test_http_hijack_plugin` demonstrates a low-level architectural pattern where the plugin bypasses standard HTTP handling to take control of the underlying TCP connection.

## Architecture Diagram

```mermaid
graph TD
    subgraph "Shared Utilities"
        BC["basic_config.go (BasicConfig, IsEmpty)"]
    end

    subgraph "Test Plugins"
        direction LR
        
        subgraph "Config Tests"
            CFG1["manual.test_load_configuration_plugin"]
            CFG2["manual.test_load_configuration_defaults_plugin"]
        end

        subgraph "HTTP/WebSocket Tests"
            HIJACK["manual.test_http_hijack_plugin"]
            METRICS["manual.test_serve_metrics_plugin"]
            UPGRADE["manual.test_http_upgrade_websocket_plugin"]
            WS_ADDR["manual.test_websocket_remote_address"]
            WS_SESS["manual.test_websocket_session"]
        end
    end

    %% Internal Dependencies
    CFG1 -->|imports| BC
    CFG2 -->|imports| BC
    
    %% Common Internal Dependencies
    classDef common fill:#f9f,stroke:#333,stroke-width:1px;
    PluginAPI["server/public/plugin"]
    ModelAPI["server/public/model"]
    MLog["server/public/shared/mlog"]
    
    class PluginAPI,ModelAPI,MLog common;

    HIJACK --> PluginAPI
    HIJACK --> MLog
    
    CFG1 --> PluginAPI
    CFG1 --> ModelAPI
    
    CFG2 --> PluginAPI
    CFG2 --> ModelAPI
    
    WS_ADDR --> PluginAPI
    WS_ADDR --> ModelAPI
    
    METRICS --> PluginAPI
    METRICS --> MLog
    
    WS_SESS --> PluginAPI
    WS_SESS --> ModelAPI
    
    UPGRADE --> PluginAPI
    UPGRADE --> ModelAPI

    %% External Dependencies
    UPGRADE -->|gorilla/websocket| EXT["github.com/gorilla/websocket"]
```


---

## Summary

# Code Structure Documentation: `server/channels/app/plugin_api_tests`
