# Code Structure: server/channels/app

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app`

---

# Code Structure Documentation: server/channels/app

This document provides a technical overview of the code organization and architectural patterns within the `server/channels/app` module. This module serves as the core application layer for the Channels subsystem, orchestrating business logic, service integration, and plugin management.

## Architectural Hierarchy

The module is organized around three primary structural entities that manage the lifecycle and state of the application:

1.  **Server (`server.go`)**: The root container. It aggregates high-level components including the `RootRouter`, `PlatformService`, `UserService`, `TeamService`, and the `JobServer`. It orchestrates the startup sequence: Platform → Enterprise → Services → Channels.
2.  **Channels (`channels.go`)**: The central state container. It manages the plugin environment, file stores, image processing, and configuration listeners. It acts as the bridge between the server infrastructure and the application logic.
3.  **App**: While often represented as a receiver on methods across various files (e.g., `post.go`, `user.go`), it functions as the primary service layer where business rules are enforced and data store interactions are coordinated.

## Functional Organization

The codebase is partitioned into several functional areas, each handled by specific sets of files:

### 1. Messaging and Post Lifecycle
*   **`post.go`**: Implements core post creation logic, including validation, sanitization, and deduplication using a `PendingPostIds` cache.
*   **`post_acknowledgements.go`**: Manages user acknowledgements for posts, enforcing a 5-minute deletion window and handling WebSocket broadcasting.
*   **`post_persistent_notification.go`**: Manages the lifecycle of notifications that require repeated delivery until user interaction occurs.
*   **`scheduled_post_job.go`**: A background worker that processes pending scheduled posts in batches.
*   **`post_helpers.go`**: Provides filtering and access control for post lists.

### 2. Plugin Infrastructure
*   **`plugin.go`**: Handles initialization, synchronization, and health checks for the plugin environment.
*   **`plugin_api.go`**: Implements the `PluginAPI` struct, which uses the **Facade Pattern** to expose safe application methods to plugins.
*   **`plugin_install.go`**: Manages plugin bundle extraction, signature verification, and cluster-wide synchronization.
*   **`plugin_requests.go`**: Acts as a **Middleware** layer, routing authenticated HTTP requests to plugins and handling CSRF/MFA security checks.
*   **`plugin_commands.go`**: Manages the registration and execution of slash commands provided by plugins.

### 3. Identity and Session Management
*   **`session.go`**: Manages user sessions, enforcing a limit of 500 sessions per user and handling idle timeouts.
*   **`user.go`**: Orchestrates user creation via tokens, invite IDs, and guest magic links.
*   **`role.go`**: Manages role definitions and permission propagation.
*   **`team.go`**: Handles team lifecycle and enforces licensing limits by archiving/restoring teams based on active counts.
*   **`bot.go`**: Manages bot account lifecycle.

### 4. Notification Subsystem
*   **`notification.go`**: Orchestrates notification distribution using a **Fan-out** pattern to fetch profiles, mentions, and thread followers in parallel.
*   **`notification_push.go`**: Implements the `PushNotificationsHub`, a **Worker Pool** that signs and dispatches mobile push notifications via JWT.
*   **`notification_email.go`**: Manages the generation and dispatch of email-based alerts.

### 5. Data Integration and Synchronization
*   **`import.go`**: Implements a concurrent **Worker Pool** for bulk JSONL data imports.
*   **`export.go`**: Handles compliance and migration data exports.
*   **`remote_cluster.go`**: Manages configurations for cross-cluster communication and shared channels.
*   **`upload.go`**: Manages the multi-step file upload lifecycle.

## Core Design Patterns

*   **Repository Pattern**: All application logic interacts with the data layer through a `Store` interface (referenced in `post.go`, `user.go`, `session.go`).
*   **Worker Pool**: Extensively used for high-throughput tasks like bulk imports (`import.go`) and push notification dispatch (`notification_push.go`).
*   **Facade / Delegation**: The `PluginAPI` delegates complex operations to the internal `App` layer while providing a simplified interface for external plugins.
*   **Observer Pattern**: Implemented via configuration listeners in `channels.go` to handle dynamic reconfiguration.
*   **Strategy Pattern**: Used in `plugin_install.go` to determine plugin installation and upgrade strategies.
*   **Singleton (StartOnce)**: Used in initialization logic, such as the fuzzing server in `webhub_fuzz.go`.

## Dependency Graph (High-Level)

```mermaid
graph TD
    Server[server.go: Server] --> Platform[Platform Service]
    Server --> Channels[channels.go: Channels]
    
    Channels --> Plugins[plugin.go: Environment]
    Channels --> FileStore[Filestore]
    
    App[Service Layer: App] --> Store[sqlstore / store]
    App --> Plugins
    
    PluginAPI[plugin_api.go] -- Facade --> App
    
    NotificationHub[notification_push.go] --> PushProxy[External Push Proxy]
    
    ImportWorker[import.go] --> App
```

## External Dependencies

The module relies on several key external libraries for core functionality:
*   **`github.com/gorilla/mux`**: HTTP routing for plugins and integration actions.
*   **`github.com/golang-jwt/jwt/v5`**: Signing push notification payloads.
*   **`github.com/pkg/errors`**: Standardized error wrapping and context.
*   **`github.com/blang/semver/v4`**: Plugin version compatibility checks.
*   **`golang.org/x/sync/errgroup`**: Managing concurrent user creation and notification tasks.

## Entry Points and Build Tooling

*   **Entry Point**: `NewServer` in `server.go` is the primary constructor for the application.
*   **Fuzzing**: `webhub_fuzz.go` provides a `go-fuzz` compatible entry point for testing WebSocket hub stability.
*   **Testing**: The module utilizes a "Self-Referential" testing pattern (`shared_channel_sync_self_referential_utils_test.go`) where a test server communicates with itself to validate cluster synchronization logic without external mocks.


---

## Summary

# Code Structure Documentation: server/channels/app
