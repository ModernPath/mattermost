# Interfaces: server/platform/services/imageproxy

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/imageproxy`

---

# Interfaces Documentation: `server/platform/services/imageproxy`

## Overview
This module provides a configurable image proxy service (`ImageProxy`) that abstracts the retrieval and processing of remote images. It supports two backend strategies: `LocalBackend` (direct fetching and serving) and `AtmosCamoBackend` (redirection to a remote signed proxy). The service integrates with the Mattermost configuration system to dynamically adjust settings and backend selection.

## Service Interface: `ImageProxy`

The primary entry point for the service is the `ImageProxy` struct, defined in `imageproxy.go`.

### Public Methods

*   **`GetImage(w http.ResponseWriter, r *http.Request)`**
    *   **Type:** HTTP Handler
    *   **Purpose:** Handles an HTTP request to retrieve and serve a proxied image.
    *   **Behavior:** Delegates to the active backend's `GetImage` method. If the image proxy is not enabled in the configuration, it returns an HTTP 501 Not Implemented status.
    *   **Side Effects:** Writes directly to the `http.ResponseWriter`.

*   **`GetImageDirect(imageURL string) (io.ReadCloser, string, error)`**
    *   **Type:** Direct Access Function
    *   **Purpose:** Retrieves proxied image content directly as a reader stream and content type string, intended for non-HTTP contexts (e.g., internal processing).
    *   **Returns:** An `io.ReadCloser` for the image body, a string representing the content type, and an error.
    *   **Behavior:** Delegates to the active backend's `GetImageDirect` method. Returns an error if the proxy is disabled.

*   **`GetProxiedImageURL(imageURL string) string`**
    *   **Type:** URL Transformation Utility
    *   **Purpose:** Converts a raw image URL into a proxied URL pointing to the Mattermost server.
    *   **Business Rules:**
        *   Data URLs (starting with `data:image/`) are returned as-is (not proxied).
        *   Images hosted on the same host as the `SiteURL` are not proxied to prevent loops.
        *   Relative and protocol-relative URLs are normalized using the `SiteURL` scheme and host.

*   **`GetUnproxiedImageURL(imageURL string) string`**
    *   **Type:** URL Transformation Utility
    *   **Purpose:** Reverses the proxy URL transformation to retrieve the original image URL from a proxied URL string.

*   **`OnConfigChange()`**
    *   **Type:** Event Listener (Observer Pattern)
    *   **Purpose:** Callback triggered by the configuration service to update the site URL and backend implementation dynamically.

---

## Backend Strategy Interface: `ImageProxyBackend`

Defined in `imageproxy.go`, this interface allows the proxy service to switch between different image handling implementations.

### Required Methods

*   **`GetImage(w http.ResponseWriter, r *http.Request)`**
    *   Handles the HTTP request for the image.
*   **`GetImageDirect(imageURL string) (io.ReadCloser, string, error)`**
    *   Fetches the image content directly.

---

## Implementation: Local Backend (`LocalBackend`)

Defined in `local.go`, this backend fetches images from remote URLs and serves them directly to the client.

### HTTP Handler Details

*   **Method:** `LocalBackend.GetImage`
*   **Protocol:** HTTP/1.1
*   **Caching:** Supports conditional requests using `If-None-Match` and `If-Modified-Since` headers. If conditions are met, returns `304 Not Modified`.
*   **Headers:**
    *   **Request:** Uses `If-None-Match` (ETag) and `If-Modified-Since` for caching.
    *   **Response:** Sets standard caching headers (ETag, Last-Modified, Cache-Control). Enforces security headers:
        *   `X-Frame-Options`
        *   `Content-Security-Policy`
        *   `X-Content-Type-Options`

### Security & Validation Protocols

*   **Content Type Whitelist:** Only specific image content types are allowed. The proxy validates the `Content-Type` header returned by the remote server.
*   **Content Sniffing:** If headers are missing or generic, the proxy inspects the first 512 bytes (`peekContentType`) to detect the actual MIME type.
*   **SVG Blocking:** Strictly blocks SVG content to prevent XSS attacks.
    *   Detection includes checking for `image/svg+xml` content type.
    *   Deep inspection of the byte stream (`isSVGContent`) checks for SVG signatures, XML declarations, and UTF-16 BOMs, regardless of the declared Content-Type.
*   **Content-Disposition:** If SVG or unknown content types are detected, the response forces `Content-Disposition: attachment` to prevent execution in the browser.

### Error Handling & Status Codes

*   **400 Bad Request:** Returned if the request creation fails or the URL is invalid.
*   **403 Forbidden:** Returned if the content type validation fails (e.g., non-image content, blocked SVGs).
*   **304 Not Modified:** Returned if the client's cached version is valid based on ETag/Last-Modified.
*   **500 Internal Server Error:** Returned if fetching the image fails.
*   **504 Gateway Timeout:** Returned if the image request times out.

---

## Implementation: AtmosCamo Backend (`AtmosCamoBackend`)

Defined in `atmos_camo.go`, this backend delegates image serving to a remote Atmos/Camo-compatible proxy service.

### HTTP Handler Details

*   **Method:** `AtmosCamoBackend.GetImage`
*   **Protocol:** HTTP/1.1
*   **Behavior:** Does not fetch the image itself. Instead, it generates a signed URL and returns an HTTP **302 Found** redirect, pointing the client to the remote proxy URL.

### Direct Access Details

*   **Method:** `AtmosCamoBackend.GetImageDirect`
*   **Behavior:** Fetches the image directly from the remote proxy using the shared HTTP client and returns the body and content type to the caller.

### URL Signing Protocol

*   **Algorithm:** HMAC-SHA1.
*   **Process:** The target image URL is signed using the configured remote options key. The resulting hex digest is appended to the remote proxy URL to authorize the request.

### Bypass Rules

The backend avoids proxying (and returns the original URL or bypasses logic) if:
*   The image host matches the `SiteURL`.
*   The image host matches the remote proxy URL.
*   The URL is already a proxied URL.

---

## External Integrations

### Configuration Service
*   **Interface:** `configservice.ConfigService`
*   **Integration:** The `ImageProxy` registers a listener via `OnConfigChange` to receive updates. It reacts to changes in `ImageProxyType` (switching backends), `SiteURL`, and remote proxy settings.

### HTTP Client
*   **Interface:** `httpservice.HTTPService`
*   **Integration:** Used by both backends to perform outbound HTTP requests (fetching remote images or communicating with the remote AtmosCamo proxy).

### Remote Proxy (AtmosCamo)
*   **Protocol:** HTTP
*   **Integration:** The `AtmosCamoBackend` makes HTTP requests to a configured remote URL. It requires a shared secret key for HMAC-SHA1 signing.

---

## Data Types

### `Error` (`error.go`)
*   **Type:** Struct
*   **Purpose:** Custom error type wrapping a standard error, used to represent specific proxy errors (e.g., disabled proxy state).

### `proxyRequest` (`local.go`)
*   **Type:** Struct
*   **Purpose:** Represents a request to be proxied, containing the target URL and the original request context.

### `contentTypeRecorder` (`local.go`)
*   **Type:** Struct
*   **Purpose:** Wraps `http.ResponseWriter` to intercept header writing, specifically to enforce `Content-Disposition` headers for security.


---

## Summary

# Interfaces Documentation: `server/platform/services/imageproxy`
