# Interfaces: server/channels/web

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/web`

---

# Interfaces Documentation: `server/channels/web`

## Overview
The `server/channels/web` module serves as the HTTP interface layer for the Channels Core subsystem. It is responsible for routing incoming HTTP requests, enforcing security policies (CSRF, Rate Limiting, Authentication), and managing specific integration protocols such as OAuth 2.0, SAML, and Incoming Webhooks. The module acts as a bridge between external clients (browsers, mobile apps, integration services) and the internal application logic (`app` layer).

## HTTP Endpoints & Protocols

### Incoming Webhooks
**File:** `webhook.go`

The module provides HTTP endpoints for receiving data from external integrations.

*   **Handler:** `incomingWebhook`
    *   **Method:** POST
    *   **Content Types:** Supports `application/json`, `application/x-www-form-urlencoded`, and `multipart/form-data`.
    *   **Validation:**
        *   Rejects requests with invalid `Content-Type` headers (400 Bad Request).
        *   Validates payload structure based on content type.
    *   **Response:** Returns plain text `ok` on success.
    *   **Debug Logging:** Payloads are logged at debug level only if the request fails and `EnableWebhookDebugging` is true.
*   **Handler:** `commandWebhook`
    *   **Method:** POST
    *   **Purpose:** Handles slash command responses from external integrations.

### OAuth 2.0
**File:** `oauth.go`

Implements the HTTP controllers for OAuth 2.0 authorization flows, acting as both an authorization server and handling client callbacks.

*   **Initialization:** `InitOAuth` registers routes for authorization, token, and callback endpoints.
*   **Handler:** `authorizeOAuthApp` (Authorization)
    *   **Method:** POST
    *   **Security:**
        *   Enforces PKCE (Proof Key for Code Exchange) for public clients using the authorization code flow (requires `code_challenge`).
        *   Validates that the `redirect_uri` matches the URIs registered with the OAuth app.
        *   Prevents users from authorizing apps if they are currently authenticated via an OAuth session themselves.
    *   **Workflow:** Trusted apps or previously authorized apps bypass the user consent screen.
*   **Handler:** `getAccessToken` (Token)
    *   **Method:** POST
    *   **Purpose:** Exchanges authorization codes or refresh tokens for access tokens. Validates grant types and client credentials.
*   **Handler:** `deauthorizeOAuthApp`
    *   **Purpose:** Handles revocation of OAuth access for the current user.

### SAML (Security Assertion Markup Language)
**File:** `saml.go`

Handles SAML Single Sign-On (SSO) authentication flows.

*   **Handler:** `loginWithSaml`
    *   **Method:** GET
    *   **Purpose:** Initiates SAML login by constructing the relay state and redirecting the user to the Identity Provider.
*   **Handler:** `completeSaml`
    *   **Method:** POST
    *   **Validation:** SAML responses must not exceed 2MB in size.
    *   **Workflows:**
        *   **Mobile:** Clients using the SAML code exchange (PKCE flow) receive a one-time login code.
        *   **Desktop:** Clients are redirected to a specific desktop login endpoint with client and server tokens.
        *   **Signup/Invite:** If the action is `signup`, the user is added to a team using the provided invite token.
        *   **Email-to-SSO:** If the action is `email_to_sso`, all existing sessions for the user are revoked.

### Magic Link Authentication
**File:** `magic_link.go`

Provides an endpoint for guest login via one-time tokens.

*   **Handler:** `loginWithMagicLinkToken`
    *   **Method:** GET (inferred from redirect behavior)
    *   **Parameters:** Requires a valid token string `t` in query parameters.
    *   **Logic:**
        *   Validates that Guest magic link login is enabled in configuration.
        *   Applies IP-based rate limiting.
        *   Redirects authenticated users to an error page (prevents re-login).
        *   Redirects successful logins to the `redirect_to` URL or site root.

### Static Assets & Client Compatibility
**File:** `static.go`

Manages the serving of the web client application and static resources.

*   **Handler:** `root`
    *   **Purpose:** Serves the main HTML entry point.
    *   **Logic:** Injects OpenGraph meta tags. Checks browser/desktop app compatibility; redirects unsupported clients to error pages.
    *   **Validation:** API calls made to the root path are rejected with 404.
*   **Handler:** `staticFilesHandler`
    *   **Cache Control:** Sets `Cache-Control: max-age=31556926, public` (1 year) for static files.
    *   **Error Handling:** 404 responses for missing files set `Cache-Control: no-cache, public`.
*   **Handler:** `robotsHandler`
    *   **Purpose:** Serves `robots.txt` disallowing all user agents.

## Request Processing Pipeline

### Middleware & Security
**File:** `handlers.go`

The core request handling is managed by the `Handler` struct and its `ServeHTTP` method.

*   **Security Checks:**
    *   **URL Length:** Requests exceeding `MaximumURLLength` configuration are rejected with `414 URI Too Long`.
    *   **Token Security:** OAuth tokens are forbidden in query strings.
    *   **CSRF:** Enforces CSRF token validation for POST requests.
    *   **Rate Limiting:** Applied per User ID if a `RateLimiter` is configured.
*   **Headers:**
    *   Sets Content Security Policy (CSP), HSTS, and Frame Options.
    *   Static file handlers include specific CSP SHA directives for subpath support.
*   **Context Creation:** Initializes the `Context` object for every request.

### Request Context & Parameters
**File:** `context.go`, `params.go`

*   **Context Management (`Context` struct):**
    *   **Session Validation:** `SessionRequired` validates sessions and checks `EnableUserAccessTokens` configuration.
    *   **Audit Logging:** `LogAudit` and `LogAuditRec` record user actions (User ID, IP, Session ID, Action path).
    *   **Permissions:** `IsSystemAdmin` checks for `ManageSystem` permission. `SetPermissionError` handles authorization failures.
*   **Parameter Parsing (`ParamsFromRequest`):**
    *   Extracts data from URL path variables and query strings.
    *   **Pagination:**
        *   `PerPage`: Defaults to 60, max 200.
        *   `LogsPerPage`: Defaults to 10000, max 10000.
        *   `LimitAfter`/`LimitBefore`: Defaults to 60, max 200.
    *   **Normalization:** Converts `TeamName` and `ChannelName` to lowercase.
    *   **Booleans:** Defaults to `false` if parsing fails.

## Error Handling & Status Codes

*   **Structured Errors:** Uses `model.AppError` for consistent error reporting across all handlers.
*   **Context Errors:** Errors are stored in `Context.Err` and processed by `handleContextError`.
*   **Specific Status Codes:**
    *   `414 URI Too Long`: URL exceeds maximum length.
    *   `400 Bad Request`: Invalid Content-Type or malformed parameters (e.g., Webhooks).
    *   `401 Unauthorized`: Authentication or CSRF failures.
    *   `404 Not Found`: Missing static files or invalid API routes.
    *   `503 Service Unavailable`: Server busy conditions.
    *   `501 Not Implemented`: Webhooks disabled via configuration.
*   **Audit Logs:** Permissions errors automatically downgrade audit log levels to `LevelPerms`.

## Dependencies

### Internal Dependencies
*   `github.com/mattermost/mattermost/server/v8/channels/app`: Core application logic layer.
*   `github.com/mattermost/mattermost/server/public/model`: Data models and shared application structures.
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging infrastructure.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context utilities.
*   `github.com/mattermost/mattermost/server/v8/channels/utils`: Utility functions.

### External Dependencies
*   `github.com/gorilla/mux`: HTTP request routing and URL matching.
*   `github.com/klauspost/compress/gzhttp`: Gzip compression support for HTTP responses.
*   `github.com/avct/uasurfer`: User-Agent parsing for client compatibility detection.

### Runtime Dependencies
*   `net/http`: Standard library HTTP server and client implementations.
*   `encoding/json`, `encoding/base64`: Data encoding/decoding.
*   `html/template`: Template rendering for HTML responses.


---

## Summary

# Interfaces Documentation: `server/channels/web`
