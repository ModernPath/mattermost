# Use Cases: server/platform/services/imageproxy

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/services/imageproxy`

---

# Use Cases Documentation: Image Proxy Service

## Module Overview
The `imageproxy` module provides a backend service for securely fetching, validating, and serving remote images. It acts as an intermediary between the client and external image sources, abstracting the complexity of remote fetching and enforcing strict security policies. The module supports two distinct operational modes (Local and AtmosCamo) which can be switched dynamically via configuration.

**User Roles & Personas:**
*   **Not explicitly defined in code.** The module interacts with "clients" (HTTP consumers) and "remote servers" but does not contain code defining specific user roles (e.g., Admin, User) or permission checks.

---

## Key User Workflows

### 1. Local Image Proxying Workflow
This workflow describes the process when the system is configured to use the `LocalBackend`. The system fetches the image directly from the remote source, validates it strictly, and serves it to the client.

**Trigger:** An HTTP request is handled by `LocalBackend.GetImage`.

**Steps:**
1.  **Request Validation:** The system validates the request URL. If the URL is malformed or parsing fails, the workflow terminates with a `400 Bad Request`.
2.  **Remote Fetch:** The system initiates an HTTP request to the remote URL specified in the proxy request.
3.  **Content Inspection:**
    *   The system inspects the response headers and the first 512 bytes of the body (`peekContentType`) to determine the actual content type.
    *   **SVG Detection:** The system checks if the content is an SVG (`isSVGContent`), including checks for UTF-16 encoding and XML declarations, regardless of the declared Content-Type header.
    *   **Whitelist Validation:** The system checks if the detected content type matches the allowed `imageContentTypes` whitelist (`contentTypeMatches`).
4.  **Security Enforcement:**
    *   If the content is an SVG or an unknown type, the system sets `Content-Disposition: attachment` to prevent browser execution.
    *   If the content is a blocked SVG, the system returns `403 Forbidden`.
    *   Security headers (CSP, X-Frame-Options, X-Content-Type-Options) are applied to the response.
5.  **Caching Check:** The system evaluates `If-None-Match` and `If-Modified-Since` headers (`should304`). If the content has not been modified, the system returns `304 Not Modified`.
6.  **Delivery:** The image content is streamed to the client.

**Error Handling:**
*   **400 Bad Request:** Invalid URL or request creation errors.
*   **403 Forbidden:** Content type validation failure (e.g., SVG detected, non-image content returned).
*   **504 Gateway Timeout:** The remote fetch request times out.
*   **500 Internal Server Error:** Generic fetching errors.

### 2. AtmosCamo Remote Proxying Workflow
This workflow describes the process when the system is configured to use the `AtmosCamoBackend`. Instead of fetching the image directly, the system generates a signed URL and redirects the client to a dedicated remote proxy service.

**Trigger:** An HTTP request is handled by `AtmosCamoBackend.GetImage`.

**Steps:**
1.  **URL Analysis:** The system analyzes the target image URL.
2.  **Bypass Checks:**
    *   If the image host matches the local `SiteURL`, the workflow is bypassed (local images are not proxied).
    *   If the image host matches the `RemoteProxyURL`, the workflow is bypassed (already proxied).
    *   Relative URLs are normalized using the `SiteURL` scheme and host.
3.  **URL Signing:** The system generates an HMAC-SHA1 signature for the URL using the configured remote options key.
4.  **Redirection:** The system responds to the client with a `302 Found` status, redirecting them to the signed remote proxy URL.

### 3. Proxied URL Generation Workflow
This workflow is used by the application logic to convert raw image URLs (found in user content, for example) into safe, proxied URLs that point back to the Mattermost server.

**Trigger:** Application code calls `ImageProxy.GetProxiedImageURL`.

**Steps:**
1.  **Availability Check:** If the image proxy service is not enabled, the function returns an error (or handles it based on context).
2.  **Input Validation:**
    *   **Data URLs:** If the input starts with `data:image/`, it is returned immediately without proxying.
    *   **Local URLs:** If the input matches the `SiteURL`, it is returned immediately without proxying.
    *   **Opaque URLs:** Malformed opaque URLs (e.g., `http:xyz`) are bypassed.
3.  **Normalization:** Relative URLs and protocol-relative URLs are resolved against the `SiteURL`.
4.  **Transformation:** The URL is encoded and formatted into the proxied URL structure expected by the `GetImage` handler.

### 4. Dynamic Configuration Workflow
The system supports changing its operational mode and settings without requiring a restart.

**Trigger:** Configuration changes are detected via `ImageProxy.OnConfigChange`.

**Steps:**
1.  **Config Update:** The system receives new configuration settings.
2.  **Backend Switching:** The system evaluates the `ImageProxyType` setting.
    *   If changed, it calls `makeBackend` to instantiate the new backend implementation (switching between `LocalBackend` and `AtmosCamoBackend`).
3.  **State Update:** The internal `SiteURL` and backend reference are updated atomically using thread-safe locks.

---

## Business Process Flows

### Security Validation Flow
The module enforces a strict security validation flow for all content processed by the `LocalBackend`:

1.  **Header Check:** Read `Content-Type` header.
2.  **Content Sniffing:** Read first 512 bytes of body.
3.  **SVG Scan:** Scan bytes for `<svg` tags or XML declarations (handling UTF-16 BOMs).
4.  **Decision:**
    *   If **SVG**: Return `403 Forbidden` (Security rule: Block SVG to prevent XSS).
    *   If **Allowed Image Type**: Proceed to serve.
    *   If **Non-Image (e.g., PDF)**: Return `403 Forbidden`.
    *   If **Unknown Type**: Serve with `Content-Disposition: attachment`.

### Caching Strategy Flow
The module implements a standard HTTP caching strategy to reduce bandwidth:

1.  **Client Request:** Client sends `If-None-Match` (ETag) or `If-Modified-Since` (Date).
2.  **Proxy Check:** `should304` function compares client headers against the remote response metadata.
3.  **Decision:**
    *   If **Match**: Return `304 Not Modified` (no body sent).
    *   If **No Match**: Fetch full image and return `200 OK` with `Cache-Control` and `Last-Modified` headers.

---

## Feature Descriptions

### Secure Local Proxying
*   **Description:** The system fetches images from remote URLs and serves them locally.
*   **User Value:** Protects users from malicious content (XSS via SVGs) and ensures only valid image types are displayed.
*   **Implementation:** Handled by `LocalBackend.ServeImage`.

### Remote Proxy Delegation (AtmosCamo)
*   **Description:** The system offloads image fetching to a separate, scalable remote proxy service.
*   **User Value:** Reduces load on the main Mattermost server and leverages specialized infrastructure for image processing.
*   **Implementation:** Handled by `AtmosCamoBackend.GetImage` (Redirects) and `AtmosCamoBackend.GetImageDirect` (Direct Fetch).

### URL Normalization & Bypassing
*   **Description:** Automatically converts relative URLs to absolute ones and intelligently bypasses the proxy for local assets or embedded data (Base64).
*   **User Value:** Ensures images load correctly regardless of how they are referenced in the source text and improves performance by not proxying local content.
*   **Implementation:** Handled by `ImageProxy.GetProxiedImageURL`.

---

## Edge Cases and Error Handling

| Scenario | Trigger | Behavior |
| :--- | :--- | :--- |
| **SVG Disguised as PNG** | Remote server returns SVG content but declares `Content-Type: image/png` | System detects SVG content via byte inspection (`isSVGContent`) and returns `403 Forbidden`. |
| **Timeout** | Remote server does not respond within the configured timeout | System returns `504 Gateway Timeout`. |
| **Non-Image Content** | Remote server returns HTML/PDF when an image was requested | System detects mismatch between expected image types and actual content and returns `403 Forbidden`. |
| **Service Disabled** | `ImageProxy` is disabled in configuration | `GetImage` returns `501 Not Implemented`. `GetImageDirect` returns a custom `Error` type. |
| **Opaque URL** | Input URL is malformed (e.g., `http:xyz`) | System bypasses proxying and returns the SiteURL or handles as invalid depending on context. |
| **Already Proxied** | Input URL is already pointing to the proxy | System detects this and prevents re-proxying loops. |

---

## Common Usage Patterns

*   **Direct HTTP Serving:** The primary pattern is an HTTP Client requesting an image endpoint. The `ImageProxy` service acts as an HTTP Handler (`GetImage`), determining the backend strategy and returning the image stream or a redirect.
*   **URL Pre-processing:** Before rendering HTML content, the application calls `GetProxiedImageURL` to rewrite all `src` attributes. This ensures that when the browser loads the page, it requests images through the proxy rather than hitting external sources directly.
*   **Direct Content Access:** For non-HTTP contexts (like generating PDFs or thumbnails), the application uses `GetImageDirect` to retrieve an `io.ReadCloser` and content type string directly, bypassing the HTTP response writing logic.


---

## Summary

# Use Cases Documentation: Image Proxy Service
