# Data Models: server/channels/web

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/web`

---

# Data Models Documentation: `server/channels/web`

## Overview
The `server/channels/web` module acts as the HTTP presentation layer for the Channels Core subsystem. It does not define persistent database schemas directly. Instead, it defines **data structures** for handling HTTP request lifecycles, routing configuration, parameter parsing, and response wrapping.

The primary data models focus on:
1.  **Request Context:** Encapsulating the state and metadata for an active HTTP request.
2.  **Parameter Parsing:** Structuring unstructured HTTP inputs (query strings, path variables) into typed objects.
3.  **Routing Configuration:** Defining how endpoints behave regarding authentication and security.
4.  **HTTP Transport:** Wrappers around standard library types to capture metadata (e.g., status codes).
5.  **Test Fixtures:** Structures used to manage the state of integration tests.

---

## Core Request Data Structures

### `Context`
**File:** `server/channels/web/context.go`

The `Context` struct is the central data container for the duration of a web request. It holds references to the application layer, request-specific data, and error states.

*   **Type:** `struct`
*   **Purpose:** To manage request-scoped data, enforce security policies, and facilitate audit logging.
*   **Key Attributes:**
    *   `App`: Reference to the main application structure.
    *   `AppContext`: The underlying application context.
    *   `Logger`: Logger instance for the request.
    *   `Params`: Parsed request parameters (see `Params` struct below).
    *   `Err`: Error state, typically a `*model.AppError`.
    *   `Session`: The active user session.
    *   `Audit`: Audit record information.
    *   `siteURL`: The site URL header.

### `Params`
**File:** `server/channels/web/params.go`

The `Params` struct aggregates all inputs extracted from an HTTP request, including path variables and query strings. It applies type conversion, normalization, and default values.

*   **Type:** `struct`
*   **Purpose:** To centralize the extraction, validation, and typing of HTTP request parameters.
*   **Key Attributes:**
    *   **Identifiers:** `UserId`, `TeamId`, `ChannelId`, `PostId`, `HookId`, `CommandId`, `EmojiId`, `RoleId`, `GroupId`, `BotId`, `TeamName`, `ChannelName`.
    *   **Pagination:** `Page`, `PerPage`, `LimitAfter`, `LimitBefore`, `LogsPerPage`.
    *   **Timestamps:** `Since`, `Before`, `After`.
    *   **Filters/Flags:** `IsLinked`, `FilterArchived`, `ExcludeOffine`, `OnlyConfirmed`, `Permanent`, `IncludeDeleted`, `FetchThreads`, `BookmarksSince`.

---

## Routing & Configuration Structures

### `Web`
**File:** `server/channels/web/web.go`, `server/channels/web/oauth.go`

The `Web` struct serves as the main container for the web routing logic. It holds the dependencies required to route requests to specific handlers.

*   **Type:** `struct`
*   **Purpose:** To initialize web routes, manage the main HTTP router, and provide utilities for request handling.
*   **Key Attributes:**
    *   `App`: Reference to the application layer (`*app.App`).
    *   `Router`: The main HTTP router (likely `*mux.Router`).
    *   `RootRouter`: The root-level HTTP router.

### `Handler`
**File:** `server/channels/web/handlers.go`

The `Handler` struct configures the behavior of specific HTTP endpoints. It acts as a configuration object for the middleware pipeline.

*   **Type:** `struct`
*   **Purpose:** Configures the behavior of an HTTP endpoint, including session requirements, MFA, static file serving, and security settings.
*   **Key Attributes:**
    *   `RequireAuth`: Boolean indicating if authentication is required.
    *   `RequireMfa`: Boolean indicating if Multi-Factor Authentication is required.
    *   `TrustRequester`: Boolean indicating if the requester should be trusted.
    *   `IsStatic`: Boolean indicating if the handler serves static files.
    *   `NoServices`: Boolean indicating if services should be disabled for this handler.
    *   `DisableWebhookDebugging`: Boolean to disable webhook debugging logs.

---

## HTTP Transport & Response Structures

### `responseWriterWrapper`
**File:** `server/channels/web/response_writer_wrapper.go`

A decorator struct that wraps the standard `http.ResponseWriter` to capture the HTTP status code written during the request.

*   **Type:** `struct`
*   **Purpose:** Wraps standard HTTP response writers to capture status codes and support optional connection interfaces.
*   **Key Attributes:**
    *   `http.ResponseWriter`: Embedded standard response writer.
    *   `status`: Integer storing the captured HTTP status code.
    *   `hijacker`: Optional interface for connection hijacking.
    *   `flusher`: Optional interface for flushing data.

### `notFoundNoCacheResponseWriter`
**File:** `server/channels/web/static.go`

A specialized wrapper around `http.ResponseWriter` used to modify cache control headers specifically when a 404 status is written.

*   **Type:** `struct`
*   **Purpose:** A wrapper around http.ResponseWriter that modifies cache headers when a 404 status is written.

---

## View Models & Client Compatibility

### `MattermostApp`
**File:** `server/channels/web/unsupported_browser.go`

Represents download information and metadata for the Mattermost desktop application, used in rendering the "unsupported browser" page.

*   **Type:** `struct`
*   **Purpose:** Represents download information and metadata for the Mattermost desktop application.

### `Browser`
**File:** `server/channels/web/unsupported_browser.go`

Represents download information for a specific web browser.

*   **Type:** `struct`
*   **Purpose:** Represents download information for a specific web browser.

### `SystemBrowser`
**File:** `server/channels/web/unsupported_browser.go`

Represents information to open or set a default system browser (specifically Edge on Windows).

*   **Type:** `struct`
*   **Purpose:** Represents information to open or set a default system browser.

---

## Test Fixture Structures

### `TestHelper`
**File:** `server/channels/web/web_test.go`

A comprehensive test fixture structure used to set up the test environment, including the server, database, and basic data entities.

*   **Type:** `struct`
*   **Purpose:** Contains App, Server, Web, Context, BasicUser, BasicChannel, BasicTeam, SystemAdminUser, tempWorkspace, IncludeCacheLayer, and TestLogger fields.
*   **Key Attributes:**
    *   `App`: The application instance.
    *   `Server`: The server instance.
    *   `Web`: The web layer instance.
    *   `Context`: The request context.
    *   `BasicUser`: A standard user entity for testing.
    *   `BasicChannel`: A standard channel entity for testing.
    *   `BasicTeam`: A standard team entity for testing.
    *   `SystemAdminUser`: An admin user entity for testing.
    *   `tempWorkspace`: Temporary workspace directory.
    *   `IncludeCacheLayer`: Boolean flag for cache layer inclusion.
    *   `TestLogger`: Logger instance for tests.

---

## Constants and Maps

### `browserMinimumSupported`
**File:** `server/channels/web/web.go`

*   **Type:** `map`
*   **Purpose:** Defines the minimum supported major versions for specific browsers.
*   **Details:** Maps browser types (e.g., IE, Safari) to integer version numbers (e.g., IE >= 12, Safari >= 12).

### `maxSAMLResponseSize`
**File:** `server/channels/web/saml.go`

*   **Type:** `constant`
*   **Purpose:** Defines the maximum allowed size for a SAML response (2MB).

### `robotsTxt`
**File:** `server/channels/web/static.go`

*   **Type:** `slice` (Byte slice)
*   **Purpose:** Contains the content of the robots.txt file served to crawlers.

---

## Relationships and Dependencies

### Internal Relationships
*   **`Web` owns `Context`:** The `Web` struct initializes and manages the routing that creates `Context` instances.
*   **`Context` owns `Params`:** The `Context` struct contains a `Params` field which is populated via `ParamsFromRequest`.
*   **`Handler` configures `Context`:** The `Handler` struct dictates how the `Context` is initialized (e.g., checking `RequireAuth` or `RequireMfa`).

### External Dependencies
The module relies heavily on the `github.com/mattermost/mattermost/server/public/model` package for core domain entities (e.g., `User`, `Channel`, `Team`, `IncomingWebhookRequest`, `AppError`). These entities are passed through the web layer but are defined elsewhere.

*   **`model.AppError`:** Used extensively in `Context` for error handling.
*   **`model.AuditRecord`:** Used in `Context` for audit logging.
*   **`model.IncomingWebhookRequest`:** Referenced in `webhook.go` for parsing payloads.

### Persistence
*   **Database Schemas:** Not determined from available code. This module acts as the controller layer; persistence logic is delegated to the `app` layer or `store` layer, which are dependencies but not defined within these files.
*   **Caching:** The `TestHelper` struct includes an `IncludeCacheLayer` field, suggesting the ability to toggle caching behavior during tests, but no explicit cache data structures (like Redis structs) are defined in this module.


---

## Summary

# Data Models Documentation: `server/channels/web`
