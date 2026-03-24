# Data Models: server/platform/services/imageproxy

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/services/imageproxy`

---

# Data Models Documentation

## Module Overview
The `server/platform/services/imageproxy` module provides data structures and interfaces to facilitate the proxying of image requests. This module does **not** define database schemas, migrations, or persistent storage entities. Instead, it relies on in-memory Go structs to manage service configuration, HTTP client states, and request/response contexts.

The data model is designed around a **Strategy Pattern**, where a main service struct (`ImageProxy`) holds configuration and delegates execution to interchangeable backend implementations (`LocalBackend`, `AtmosCamoBackend`) via a defined interface.

## Core Data Structures

### Service Management

#### `ImageProxy`
*   **File:** `server/platform/services/imageproxy/imageproxy.go`
*   **Type:** `struct`
*   **Description:** The main service struct acting as the entry point for image proxying operations.
*   **Attributes (Based on functional description):**
    *   Holds the active configuration settings.
    *   Maintains an instance of an HTTP client.
    *   Maintains a logger instance.
    *   Holds the active backend implementation (either `LocalBackend` or `AtmosCamoBackend`).
*   **Concurrency:** Uses read-write locks to ensure thread-safe access to the backend and configuration state.

#### `Error`
*   **File:** `server/platform/services/imageproxy/error.go`, `server/platform/services/imageproxy/imageproxy.go`
*   **Type:** `struct`
*   **Description:** A custom error type that wraps a standard Go error. It allows the proxy to return domain-specific errors while satisfying the standard `error` interface.

### Backend Implementations

#### `LocalBackend`
*   **File:** `server/platform/services/imageproxy/local.go`
*   **Type:** `struct`
*   **Description:** Implements the proxy logic by fetching images directly from remote URLs.
*   **Attributes (Based on functional description):**
    *   Holds an HTTP client used for fetching remote images.
    *   Holds a base URL for the proxy service.

#### `AtmosCamoBackend`
*   **File:** `server/platform/services/imageproxy/atmos_camo.go`
*   **Type:** `struct`
*   **Description:** Implements the proxy logic by redirecting or fetching images through a remote Atmos/Camo-compatible proxy server.
*   **Attributes (Based on functional description):**
    *   Holds the Site URL configuration.
    *   Holds the remote proxy URL.
    *   Holds signing options (used for HMAC-SHA1 generation).
    *   Holds an HTTP client.

### Request & Response Handling

#### `proxyRequest`
*   **File:** `server/platform/services/imageproxy/local.go`
*   **Type:** `struct`
*   **Description:** Represents an internal request structure for the proxy.
*   **Attributes (Based on functional description):**
    *   Contains the target URL to be fetched.
    *   Contains the original request context.

#### `contentTypeRecorder`
*   **File:** `server/platform/services/imageproxy/local.go`
*   **Type:** `struct`
*   **Description:** A wrapper around `http.ResponseWriter` used to intercept and modify headers during the response writing process.
*   **Attributes (Based on functional description):**
    *   Embeds `http.ResponseWriter`.
    *   Holds a filename string used for `Content-Disposition` headers.

#### `URLError`
*   **File:** `server/platform/services/imageproxy/local.go`
*   **Type:** `struct`
*   **Description:** Represents a specific error related to URL handling.
*   **Attributes (Based on functional description):**
    *   Contains a message string.
    *   Contains the problematic URL string.

## Interfaces

### `ImageProxyBackend`
*   **File:** `server/platform/services/imageproxy/imageproxy.go`
*   **Type:** `interface`
*   **Description:** Defines the contract for image proxy implementations.
*   **Implemented By:** `LocalBackend`, `AtmosCamoBackend`.
*   **Behavior:** Enforces a standard API for fetching images (via HTTP handler or direct retrieval) across different proxying strategies.

## Data Validation Rules

The module enforces strict validation on data entering and leaving the proxy to ensure security and correctness.

### Content Type Validation
*   **Source:** `server/platform/services/imageproxy/local.go`
*   **Allowed Types:** Only specific image content types (defined in an internal whitelist) are permitted to be proxied.
*   **SVG Blocking:** Responses identified as SVG content (via header inspection or byte stream sniffing) are explicitly blocked to prevent stored XSS attacks.
*   **Content Sniffing:** If Content-Type headers are missing or generic, the system inspects the first 512 bytes of the response body to detect the actual MIME type.
*   **Encoding Detection:** The system specifically checks for UTF-16 LE/BE Byte Order Marks (BOM) to identify SVGs that may be encoded differently.

### URL Validation
*   **Source:** `server/platform/services/imageproxy/imageproxy.go`, `server/platform/services/imageproxy/atmos_camo.go`
*   **Local Bypass:** URLs matching the SiteURL host are not proxied to prevent loops.
*   **Relative URLs:** Relative paths are normalized using the SiteURL scheme and host.
*   **Opaque URLs:** Opaque URLs (e.g., `http:xyz`) are bypassed or rejected.
*   **Data URLs:** URLs starting with `data:image/` are not proxied.
*   **Re-proxying Prevention:** URLs that have already been proxied are detected and not proxied again.

## Data Handling Strategies

### Caching
*   **HTTP Caching:** The `LocalBackend` manages HTTP caching headers. It supports conditional requests using `If-None-Match` (ETag) and `If-Modified-Since` headers, allowing the server to respond with `304 Not Modified` when appropriate.

### Security Headers
*   **Response Modification:** The `contentTypeRecorder` struct ensures that security headers are set on responses.
*   **Content-Disposition:** For SVG or unknown content types, the system forces a `Content-Disposition: attachment` header to prevent the browser from executing the content.

## Persistence
**Status:** Not applicable.
This module does not implement database persistence, migrations, or long-term storage. It operates entirely on transient HTTP request data and in-memory configuration state.


---

## Summary

# Data Models Documentation
