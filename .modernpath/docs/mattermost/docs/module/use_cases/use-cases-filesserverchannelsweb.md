# Use Cases: server/channels/web

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/web`

---

# Use Cases Documentation: `server/channels/web`

## Overview
The `server/channels/web` module provides the HTTP interface for the Channels Core subsystem. It handles the user-facing workflows for authentication (SAML, OAuth, Magic Links), integration via webhooks, and the delivery of the web application interface. The module enforces security policies, manages request contexts, and ensures client compatibility before serving content.

## User Roles and Personas
*   **System Admin**: A user with the 'ManageSystem' permission (checked via `IsSystemAdmin`).
*   **Regular User**: Standard authenticated users interacting with the web interface.
*   **Bot**: Automated users; specific logic allows User Access Tokens for bots even if disabled for regular users.
*   **Mobile Client**: Users accessing the system via mobile applications, subject to specific authentication flows (e.g., code exchange).
*   **Desktop Client**: Users accessing the system via the desktop application, subject to version compatibility checks.
*   **External Integrations**: Automated systems sending data via Incoming Webhooks.

## Key User Journeys and Workflows

### 1. User Authentication via SAML SSO
**Trigger**: User initiates login via SAML.
**Workflow**:
1.  **Initiation**: The system handles a GET request to the SAML login endpoint (`loginWithSaml`), constructing a relay state and redirecting the user to the Identity Provider.
2.  **Completion**: The Identity Provider sends a POST request back to the system (`completeSaml`).
3.  **Validation**:
    *   The SAML response size is validated (must not exceed 2MB).
    *   The assertion is processed to authenticate the user.
4.  **Session Creation**:
    *   **Mobile Clients**: If using SAML code exchange (PKCE), the user receives a one-time login code instead of a session cookie.
    *   **Desktop Clients**: The user is redirected to a specific desktop login endpoint with client and server tokens.
    *   **Standard Web**: A session is created for the browser.
5.  **Specific Actions**:
    *   **Signup**: If the action is 'signup', the user is added to a team using an invite token or ID.
    *   **Email to SSO**: If the action is 'email_to_sso', all existing sessions for the user are revoked.

### 2. OAuth 2.0 Application Authorization
**Trigger**: A user or client attempts to authorize an OAuth application.
**Workflow**:
1.  **Authorization Request**: The user accesses the authorization endpoint (`authorizeOAuthPage`).
2.  **Security Checks**:
    *   **PKCE**: Public clients using the authorization code flow must provide a `code_challenge`.
    *   **Redirect URI**: The requested redirect URI must match those registered with the OAuth app.
    *   **Session**: Users cannot authorize apps if they are currently authenticated via an OAuth session themselves.
3.  **Consent Handling**:
    *   **Trusted Apps**: If the app is trusted or previously authorized, the consent screen is bypassed, and the app is automatically authorized.
    *   **Standard Flow**: The user is presented with a consent screen.
4.  **Token Exchange**: The client exchanges an authorization code or refresh token for an access token (`getAccessToken`).
5.  **Deauthorization**: A user can revoke access via the deauthorization endpoint (`deauthorizeOAuthApp`).

### 3. Guest Login via Magic Link
**Trigger**: A user clicks a guest magic link.
**Workflow**:
1.  **Request**: The user accesses the magic link endpoint with a token `t` in query parameters (`loginWithMagicLinkToken`).
2.  **Validation**:
    *   The system verifies that Guest magic link login is enabled in the configuration.
    *   IP-based rate limiting is applied to prevent brute force attacks.
    *   The token is validated.
3.  **Execution**:
    *   If the user is already logged in, they are redirected to an error page.
    *   If valid, a session is created.
4.  **Redirection**: The user is redirected to the URL specified in `redirect_to` or the site root.

### 4. Incoming Webhook Processing
**Trigger**: An external service sends data to a webhook URL.
**Workflow**:
1.  **Reception**: The system receives a POST request at the webhook endpoint (`incomingWebhook`).
2.  **Parsing**:
    *   The Content-Type header is parsed. Supported types include JSON, `application/x-www-form-urlencoded`, and `multipart/form-data`.
    *   If the Content-Type is present but invalid, the request is rejected with 400 Bad Request.
3.  **Validation**:
    *   Webhooks must be enabled in the configuration; otherwise, a 501 Not Implemented is returned.
    *   Payloads must contain text content.
4.  **Channel Handling**:
    *   Supports posting to channels by name (with or without `#` prefix) or to users by username (with `@` prefix).
    *   If a webhook is created with `ChannelLocked` set to true, requests attempting to override the channel are forbidden.
5.  **Response**: On success, the system returns a plain text response "ok".

### 5. Web Application Access & Compatibility
**Trigger**: A user navigates to the root URL or requests a static asset.
**Workflow**:
1.  **Root Request**:
    *   The system checks browser and desktop app compatibility.
    *   **Unsupported Clients**: If the browser is too old (e.g., IE < 12, Safari < 12) or the desktop app is outdated, the user is redirected to a specific error page with download links.
    *   **Supported Clients**: The main HTML entry point is served, injecting OpenGraph meta tags for SEO.
2.  **Static File Serving**:
    *   Static files (JS bundles, plugins) are served with a `Cache-Control: max-age=31556926, public` header (1 year).
    *   Requests with `If-Modified-Since` headers in the future return 304 Not Modified.
    *   Missing files return 404 with `Cache-Control: no-cache, public`.
3.  **Robots.txt**: The system serves a `robots.txt` file that disallows all user agents from crawling the site.

### 6. API Request Processing
**Trigger**: A client makes an API call.
**Workflow**:
1.  **Security Checks**:
    *   Requests exceeding the configured `MaximumURLLength` are rejected with 414 URI Too Long.
    *   OAuth tokens are forbidden in query strings.
2.  **Authentication & Authorization**:
    *   `SessionRequired`: Validates the session. User Access Tokens are rejected if disabled, unless the session belongs to a bot.
    *   `MfaRequired`: Checks if Multi-Factor Authentication is required for the session.
    *   `CSRF`: POST requests must include a valid CSRF token (unless strict enforcement is disabled and the `X-Requested-With=XMLHttpRequest` header is present).
3.  **Parameter Parsing**:
    *   Path variables and query strings are extracted into a `Params` struct.
    *   **Pagination**: Parameters like `PerPage` default to 60 and are clamped to a maximum of 200.
    *   **Normalization**: Team and Channel names are converted to lowercase.
4.  **Rate Limiting**: Applied per User ID if a RateLimiter is configured.

## Business Process Flows

### Audit Logging
*   **Trigger**: Specific actions are performed during request handling.
*   **Process**: The system (`Context.LogAudit`) records audit entries including User ID, IP Address, Action path, Session ID, and extra info.
*   **Rule**: Permissions errors automatically downgrade the audit log level to `LevelPerms`.

### Error Handling & Redirection
*   **API Errors**: API calls returning 404 result in a JSON response with a detailed error message.
*   **Web Errors**: Non-API 404 calls render a web app error or standard 404 page.
*   **SAML Errors**: SAML login errors result in a redirect (HTTP 302) only for desktop clients on non-API endpoints.

## Permission and Access Control Scenarios
*   **User Access Tokens**: Controlled by the `EnableUserAccessTokens` configuration. If disabled, requests using these tokens are rejected unless the session belongs to a bot.
*   **Cloud License**: Access to specific endpoints can be restricted to requests authenticated via a Cloud Key token (`CloudKeyRequired`).
*   **Remote Cluster**: Access can be restricted to requests authenticated via a Remote Cluster token (`RemoteClusterTokenRequired`).
*   **System Admin**: Specific checks exist to verify if the current user has the 'ManageSystem' permission.

## Edge Cases and Error Handling
*   **Oversized SAML Responses**: Responses larger than 2MB are rejected during SAML completion.
*   **Invalid Content Types**: Webhook requests with malformed `Content-Type` headers are rejected with 400 Bad Request.
*   **Locked Webhooks**: Attempts to change the channel on a locked webhook result in a forbidden error.
*   **Disabled Features**: Attempting to use webhooks or OAuth when the respective service is disabled in configuration results in 501 Not Implemented or specific errors.
*   **Browser Compatibility**: Users on unsupported browsers (e.g., old versions of IE or Safari) are blocked from loading the app and shown an upgrade page.

## Common Usage Patterns
*   **Pagination**: API requests consistently use `page` and `per_page` parameters, with the system enforcing maximum limits (e.g., max 200 items per page) to prevent excessive load.
*   **Boolean Parameters**: Query parameters representing booleans (e.g., `exclude_offline`) accept various string representations ('1', 't', 'TRUE') and default to false if missing or invalid.
*   **Caching**: Static assets are aggressively cached (1 year) to improve performance, while error responses (404s) explicitly disable caching to allow quick recovery.


---

## Summary

# Use Cases Documentation: `server/channels/web`
