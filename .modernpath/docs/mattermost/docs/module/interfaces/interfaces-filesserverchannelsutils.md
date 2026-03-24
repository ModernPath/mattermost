# Interfaces: server/channels/utils

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/utils`

---

# Interfaces Documentation: server/channels/utils

This module provides the foundational utility layer for the Channels Core subsystem, focusing on HTTP request validation, cryptographic security protocols, data transformation (Markdown/Unicode), and integration points for web and mobile clients.

## 1. HTTP & Web Integration Points

The module provides utilities for managing how the server communicates with web and mobile clients, specifically regarding request validation and response rendering.

### Request Validation
*   **Origin Checking (CORS):** The `CheckOrigin` and `OriginChecker` functions (in `api.go`) validate the `Origin` header of incoming HTTP requests against a space-separated list of allowed origins. It supports wildcard (`*`) matching.
*   **Embedded Context Detection:** `CheckEmbeddedCookie` (in `api.go`) determines if the client is running within an iframe by checking if the `MMEMBED` cookie is set to `1`.
*   **Mobile Request Detection:** `IsMobileRequest` (in `utils.go`) identifies mobile clients by scanning the `User-Agent` header for keywords such as "iPhone", "Android", or "Mobile".

### Response Rendering (HTML/Redirects)
The module handles the generation of HTML responses for specific lifecycle events:
*   **Web Error Pages:** `RenderWebError` and `RenderWebAppError` (in `api.go`) render HTML error pages. To prevent parameter tampering, error URLs are cryptographically signed using SHA256.
*   **Mobile Error Handling:** `RenderMobileError` (in `api.go`) renders HTML for mobile clients. It validates redirect URL schemes against the `AppCustomURLSchemes` configuration to prevent open redirect vulnerabilities.
*   **Mobile OAuth Completion:** `RenderMobileAuthComplete` (in `api.go`) provides the HTML interface for completing mobile authentication flows, facilitating the handoff back to the native application.

### Subpath Support
The module enables hosting the application under a non-root URL (e.g., `/mattermost/`).
*   **Asset Rewriting:** `UpdateAssetsSubpath` (in `subpath.go`) modifies `root.html`, `manifest.json`, and CSS files to ensure static resource references include the configured subpath.
*   **CSP Integrity:** `GetSubpathScriptHash` (in `subpath.go`) generates a SHA-256 hash of the inline "publicPath" script for inclusion in Content-Security-Policy (CSP) headers.

## 2. Cryptographic Protocols & Security

The module implements several security interfaces for data integrity and license enforcement.

### License Validation
*   **Protocol:** RSA Signature Verification.
*   **Mechanism:** Licenses are base64-encoded JSON blobs. The last 256 bytes of the decoded file contain an RSA signature using PKCS1v15 padding and SHA512 hashing (`license.go`).
*   **Key Management:** Public keys for both production and test environments are embedded directly into the binary using Go's `embed` directive (`license_public_key.go`).

### URL Signing
*   **Protocol:** ECDSA/SHA256.
*   **Application:** Used to sign redirect URLs for error pages to ensure that error messages and status codes have not been altered by the client (`api_test.go`, `api.go`).

### Path Sanitization
*   **Archive Security:** `UnzipToPath` (in `archive.go`) implements path sanitization to prevent directory traversal attacks. It strips `..` segments and rejects filenames consisting only of dots.
*   **Filesystem Permissions:** Extracted directories are restricted to `0700` and files to `0600` (`archive.go`).

## 3. Data Exchange Formats & Protocols

### Policy Mapping (Authorization)
The module defines the mapping between system-wide restriction policies and specific role permissions via `policies-roles-mapping.json`.
*   **Format:** JSON.
*   **Structure:** Maps policy names (e.g., `restrictPublicChannelCreation`) to restriction levels (`all`, `team_admin`, `system_admin`), defining which roles (`team_user`, `channel_admin`, etc.) should or should not have specific permissions.

### Markdown & Text Processing
*   **Markdown to HTML:** `MarkdownToHTML` (in `markdown.go`) converts Markdown strings to HTML, including a transformation logic that resolves relative links to absolute URLs using the system's `SiteURL`.
*   **Plain Text Extraction:** `StripMarkdown` and `StripMarkdownAndDecode` (in `markdown.go`) remove Markdown syntax and decode HTML entities for plain-text contexts like push notifications.

### Unicode Normalization
*   **Normalization Form:** NFC (Canonical Composition).
*   **Purpose:** `NormalizeFilename` (in `unicode.go`) ensures that filenames uploaded from different operating systems (e.g., NFD from macOS) are stored and compared consistently in NFC form.

## 4. External Service Integrations

### HTTP Client Utilities
*   **Conditional Requests:** `GetURLWithCache` (in `utils.go`) facilitates external HTTP calls with support for `ETag` and `If-Modified-Since` headers. It manages a `RequestCache` structure to store response bodies and headers, reducing bandwidth for unchanged external resources.

### Time & Localization
*   **Localization Interface:** Integrates with the `i18n` package to provide translated time components.
*   **Format:** `GetFormattedPostTime` (in `time.go`) produces a `FormattedPostTime` struct containing localized year, month, day, and timezone strings based on user preferences (e.g., 12h vs 24h clock).

## 5. Error Handling & Status Codes

*   **Size Limits:** `LimitedReaderWithError` (in `file.go`) enforces byte limits on stream reads, returning a specific `ErrSizeLimitExceeded` error instead of a standard `EOF` when a limit is reached.
*   **Retry Logic:** `ProgressiveRetry` and `LongProgressiveRetry` (in `backoff.go`) implement configurable retry strategies for transient operations, returning the final error after all attempts are exhausted.
*   **App Errors:** Many functions return `model.AppError`, the standard error interface for Mattermost, which includes localized messages and HTTP status codes.


---

## Summary

# Interfaces Documentation: server/channels/utils
