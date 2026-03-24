# Code Structure: server/channels/web

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/web`

---

# Code Structure Documentation: `server/channels/web`

## Overview
The `server/channels/web` module implements the HTTP web layer for the Channels Core subsystem. It is responsible for request routing, middleware processing, session management, authentication flows (OAuth, SAML, Magic Links), and serving static assets. The code is organized into core infrastructure components (routing, context, parameter parsing) and feature-specific controllers (OAuth, webhooks, SAML).

**Module Statistics:**
- **Language:** Go
- **Files:** 21
- **Total Lines of Code:** 7514
- **Complexity:** High (primarily in `handlers.go`, `oauth.go`, and `web_test.go`)

---

## Directory Structure and File Organization

The module is organized by concern, separating core HTTP infrastructure from specific feature handlers and testing utilities.

### Core Infrastructure
- **`web.go`**: Central initialization and routing hub. Contains the `Web` struct which manages the main HTTP router (`gorilla/mux`) and orchestrates the registration of sub-routes.
- **`handlers.go`**: Implements the core HTTP request pipeline. Defines the `Handler` struct and `ServeHTTP` method, handling middleware logic such as security checks, CSRF validation, session authentication, and security headers (CSP, HSTS).
- **`context.go`**: Defines the `Context` struct, which encapsulates request-scoped state (App, Session, Logger, Params). Provides helper methods for audit logging, permission checks, and error handling.
- **`params.go`**: Handles HTTP request parameter extraction. Defines the `Params` struct and `ParamsFromRequest` function to parse URL path variables and query strings with type conversion and default values.
- **`response_writer_wrapper.go`**: A utility wrapper around `http.ResponseWriter` to capture HTTP status codes and support optional interfaces (`Hijacker`, `Flusher`).

### Feature Controllers
- **`oauth.go`**: HTTP handlers for OAuth 2.0 flows (authorization, token exchange, callbacks). Implements `InitOAuth` to register routes.
- **`saml.go`**: HTTP handlers for SAML SSO authentication flows (login initiation, response processing). Implements `InitSaml`.
- **`webhook.go`**: Handlers for incoming webhooks and slash command responses. Parses JSON/form-data payloads. Implements `InitWebhooks`.
- **`magic_link.go`**: Handler for guest login via magic link tokens. Implements `InitMagicLink`.
- **`static.go`**: Serves static assets (JavaScript bundles, plugins), the root HTML entry point, and compatibility checks. Implements `InitStatic`.

### View Helpers
- **`unsupported_browser.go`**: Data structures and logic to render the "unsupported browser" page, including OS/Browser detection and download link generation.
- **`unsupported_desktop_app.go`**: Logic to render the "unsupported desktop app" page using localized strings and configuration.

### Testing
- **`web_test.go`**: Primary test harness. Defines the `TestHelper` struct and setup functions (`Setup`, `SetupWithStoreMock`) for integration testing.
- **`handlers_test.go`**: Unit tests for middleware, security headers, and CSRF logic.
- **`oauth_test.go`**: Integration tests for OAuth 2.0 flows.
- **`saml_test.go`**: Unit tests for SAML callback security and relay state decoding.
- **`webhook_test.go`**: Integration tests for incoming webhook payloads and validation.
- **`params_test.go`**: Unit tests for request parameter parsing logic.
- **`context_test.go`**: Unit tests for context validation methods (MFA, Cloud keys).
- **`response_writer_wrapper_test.go`**: Unit tests for the response writer wrapper utility.
- **`main_test.go`**: Test suite entry point using `testlib` for environment setup.

---

## Key Components and Responsibilities

### 1. `Web` (in `web.go`)
- **Responsibility:** Acts as the central Facade for the web layer. Initializes the router and delegates route registration to feature-specific `Init*` functions.
- **Key Methods:**
    - `New()`: Constructor that initializes the router and calls `Init*` methods for OAuth, Webhooks, SAML, etc.
    - `Handle404()`: Custom 404 handler that differentiates between API calls (JSON response) and web calls (HTML render).
    - `CheckClientCompatibility()`: Validates browser versions against `browserMinimumSupported` map.
    - `CheckDesktopAppCompatibility()`: Validates desktop app versions against configuration.

### 2. `Handler` (in `handlers.go`)
- **Responsibility:** Middleware pipeline entry point. Wraps specific handler functions to enforce security, logging, and context creation.
- **Key Methods:**
    - `ServeHTTP()`: Main entry point. Performs URL length checks, context creation, session authentication, CSRF validation, rate limiting, and security header injection.
    - `NewHandler()`: Factory to create a standard handler wrapper.
    - `NewStaticHandler()`: Factory to create a handler for static files with specific CSP directives.

### 3. `Context` (in `context.go`)
- **Responsibility:** Request-scoped state management. Holds references to the App layer, Session, Logger, and parsed Params.
- **Key Methods:**
    - `SessionRequired()`: Validates session existence and User Access Token settings.
    - `LogAudit()`: Records audit events with user, session, and IP info.
    - `SetPermissionError()`, `SetInvalidParamError()`: Standardized error setting.
    - `HandleEtag()`: Manages ETag caching logic.

### 4. `Params` (in `params.go`)
- **Responsibility:** Request parameter parsing and normalization.
- **Key Methods:**
    - `ParamsFromRequest()`: Extracts path variables and query strings, applying pagination limits (e.g., `PerPage` max 200) and normalizing names (lowercase).

### 5. `TestHelper` (in `web_test.go`)
- **Responsibility:** Provides a reusable testing infrastructure for the web layer.
- **Key Methods:**
    - `Setup()`: Initializes a test helper with a real database.
    - `SetupWithStoreMock()`: Initializes a test helper with a mocked database.
    - `InitBasic()`: Seeds the database with basic entities (User, Team, Channel).

---

## Code Patterns and Architectural Decisions

### 1. Middleware Pipeline Pattern
The module utilizes a wrapping pattern where the `Handler` struct (in `handlers.go`) implements `http.Handler`. The `ServeHTTP` method acts as a central middleware pipeline that:
1.  Performs security checks (URL length).
2.  Creates the `Context`.
3.  Authenticates the session.
4.  Validates CSRF tokens.
5.  Delegates to the specific handler function.
6.  Handles errors and logging.

### 2. Dependency Injection
The `Web` struct holds a reference to the `*app.App` layer (defined in `github.com/mattermost/mattermost/server/v8/channels/app`). This `App` instance is passed down to the `Context` and specific handlers, bridging the web layer to the business logic layer.

### 3. Route Initialization Strategy
Routing is decentralized by feature but centralized by initialization. The `Web.New()` constructor calls specific `Init*` methods (e.g., `InitOAuth`, `InitWebhooks`, `InitSaml`) found in their respective files. Each `Init*` function registers its specific paths with the main router.

### 4. Decorator Pattern for Response Writing
The `responseWriterWrapper` struct decorates `http.ResponseWriter` to capture the HTTP status code written during the request lifecycle, which is essential for logging and metrics without modifying the underlying handler logic.

### 5. Builder Pattern in Testing
The `TestHelper` setup uses a builder-like approach (referenced as "Builder Pattern (for App options)" in `web_test.go`) to configure the application server with specific test options (e.g., disabling Sentry, relaxing password rules).

---

## Dependency Graph

Based on the imports found in the analysis data:

### Internal Dependencies (Mattermost)
The web layer depends heavily on the broader Channels infrastructure:
- **`github.com/mattermost/mattermost/server/v8/channels/app`**: The core application layer (business logic).
- **`github.com/mattermost/mattermost/server/public/model`**: Shared data models (e.g., `AppError`, `User`, `AuditRecord`).
- **`github.com/mattermost/mattermost/server/v8/channels/utils`**: Shared utilities (e.g., `fileutils`).
- **`github.com/mattermost/mattermost/server/v8/channels/store/storetest/mocks`**: Mocked store interfaces for testing.
- **`github.com/mattermost/mattermost/server/public/shared/mlog`**: Logging infrastructure.
- **`github.com/mattermost/mattermost/server/public/shared/i18n`**: Internationalization.
- **`github.com/mattermost/mattermost/server/public/shared/request`**: Request context utilities.
- **`github.com/mattermost/mattermost/server/v8/platform/shared/templates`**: Template rendering for HTML pages.

### External Dependencies
- **`github.com/gorilla/mux`**: HTTP request routing and URL matching.
- **`github.com/stretchr/testify`**: Testing framework (`assert`, `require`).
- **`github.com/avct/uasurfer`**: User-Agent string parsing for browser/OS detection.
- **`github.com/klauspost/compress/gzhttp`**: Gzip compression support for HTTP handlers.
- **`github.com/blang/semver/v4`**: Semantic versioning for desktop app compatibility checks.
- **`github.com/gorilla/schema`**: Schema decoding (used in `webhook.go`).

---

## Layering

The code structure suggests a clear layering:

1.  **Web Layer (`server/channels/web`)**:
    *   Handles HTTP transport.
    *   Parses parameters (`params.go`).
    *   Manages request context (`context.go`).
    *   Enforces security/middleware (`handlers.go`).
2.  **Application Layer (`github.com/mattermost/mattermost/server/v8/channels/app`)**:
    *   Referenced via the `App` field in `Web` and `Context`.
    *   The web layer delegates business logic execution (e.g., `app.CreateSession`, `app.GetOAuthApp`) to this layer.

---

## Request Flow Diagram

```mermaid
graph TD
    A[HTTP Request] --> B(Web Router in web.go)
    B --> C{Route Match}
    C -->|OAuth| D[oauth.go Handlers]
    C -->|Webhook| E[webhook.go Handlers]
    C -->|SAML| F[saml.go Handlers]
    C -->|Static| G[static.go Handlers]
    C -->|Other| H[Specific Feature Handler]
    
    D --> I(Handler.ServeHTTP in handlers.go)
    E --> I
    F --> I
    G --> I
    H --> I
    
    I --> J{Security Checks}
    J -->|Fail| K[Error Response]
    J -->|Pass| L[Create Context]
    
    L --> M[Session/CSRF/Auth Validation]
    M -->|Fail| K
    M -->|Pass| N[Execute Handler Function]
    
    N --> O[Call App Layer Logic]
    O --> P[Return Response]
    P --> Q[Log Audit/Metrics]
    Q --> R[HTTP Response]
```

---

## Entry Points

- **`Web.New(app *app.App)`**: The primary entry point for initializing the web subsystem. It constructs the `Web` struct, initializes the router, and registers all route handlers.
- **`TestMain(m *testing.M)`** (in `main_test.go`): The entry point for the test suite, initializing the `MainHelper` for database and resource setup.
- **`Handler.ServeHTTP(rw http.ResponseWriter, r *http.Request)`**: The runtime entry point for every HTTP request handled by the system (excluding static files which use `NewStaticHandler`).


---

## Summary

# Code Structure Documentation: `server/channels/web`
