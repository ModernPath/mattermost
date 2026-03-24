# Code Structure: server/platform/services/imageproxy

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/imageproxy`

---

# Code Structure Documentation: `server/platform/services/imageproxy`

## Overview
The `imageproxy` module is a Go-based service within the Platform Services subsystem designed to fetch and serve remote images through a controlled endpoint. It implements a **Strategy Pattern** to support multiple backend implementations (`Local` and `AtmosCamo`) selected dynamically via configuration. The architecture enforces strict separation between the core service orchestration (`imageproxy.go`) and the specific proxying logic implementations.

## Directory Structure
The module consists of 7 files organized by implementation and testing:

*   **`imageproxy.go`**: Core service implementation, configuration handling, and backend interface definition.
*   **`error.go`**: Custom error type definitions for the package.
*   **`local.go`**: Implementation of the `LocalBackend` strategy, handling direct image fetching, security validation, and content sniffing.
*   **`atmos_camo.go`**: Implementation of the `AtmosCamoBackend` strategy, handling URL signing and redirection to a remote proxy.
*   **`imageproxy_test.go`**: Unit tests for the core service, focusing on URL transformation and configuration changes.
*   **`local_test.go`**: Unit tests for `LocalBackend`, specifically targeting security features like SVG blocking and content validation.
*   **`atmos_camo_test.go`**: Unit tests for `AtmosCamoBackend`, validating URL generation and redirection logic.

## Architectural Patterns

### Strategy Pattern
The module utilizes the `ImageProxyBackend` interface to abstract the proxying mechanism.
*   **Context**: The `ImageProxy` struct in `imageproxy.go` holds a reference to the active backend.
*   **Strategies**:
    *   `LocalBackend` (`local.go`): Fetches images directly using an internal HTTP client.
    *   `AtmosCamoBackend` (`atmos_camo.go`): Redirects requests or fetches from a remote signed URL.
*   **Selection**: The `makeBackend` factory method in `imageproxy.go` instantiates the correct strategy based on configuration settings.

### Factory Pattern
Multiple factory functions are employed to construct components:
*   `MakeImageProxy`: Constructs the main service with dependencies (config, HTTP client, logger).
*   `makeLocalBackend`: Internal factory for creating `LocalBackend` instances.
*   `makeAtmosCamoBackend`: Internal factory for creating `AtmosCamoBackend` instances.

### Observer Pattern
The `ImageProxy` struct implements configuration watching:
*   **Interface**: `OnConfigChange` method allows the service to react to configuration updates.
*   **Behavior**: Updates the `siteURL` and rebuilds the backend implementation when settings change.

### Wrapper/Middleware Pattern
*   **`contentTypeRecorder`**: A struct defined in `local.go` that embeds `http.ResponseWriter`. It intercepts header writes to enforce `Content-Disposition: attachment` for security-sensitive content types (e.g., SVG).

## Key Components

### 1. Core Service (`imageproxy.go`)
*   **Struct**: `ImageProxy`
*   **Responsibilities**:
    *   Acts as the entry point for HTTP requests (`GetImage`).
    *   Manages URL transformation (`GetProxiedImageURL`, `GetUnproxiedImageURL`).
    *   Thread-safe access to configuration and backend state using `sync.RWMutex`.
*   **Interface**: `ImageProxyBackend` defines the contract for implementations.

### 2. Local Backend (`local.go`)
*   **Struct**: `LocalBackend`
*   **Responsibilities**:
    *   Direct HTTP fetching of remote images.
    *   Security enforcement: Blocks SVG content (via `isSVGContent`) and enforces content type whitelists.
    *   Caching support: Handles `304 Not Modified` responses via `should304`.
    *   Content Sniffing: Uses `peekContentType` to detect MIME types from response bytes if headers are missing.

### 3. AtmosCamo Backend (`atmos_camo.go`)
*   **Struct**: `AtmosCamoBackend`
*   **Responsibilities**:
    *   Generates HMAC-SHA1 signed URLs for remote proxy services.
    *   Handles protocol-relative URL normalization.
    *   Serves images via HTTP redirect (`302 Found`) or direct fetch (`GetImageDirect`).

### 4. Error Handling (`error.go`)
*   **Struct**: `Error`
*   **Mechanism**: Wraps standard errors to provide context specific to the image proxy domain.

## Dependency Graph

### Internal Dependencies
The module relies on several internal Mattermost packages:
*   `github.com/mattermost/mattermost/server/public/model`: Used for configuration and model structures.
*   `github.com/mattermost/mattermost/server/public/shared/configservice`: For configuration management integration.
*   `github.com/mattermost/mattermost/server/public/shared/httpservice`: Provides shared HTTP client utilities.
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging facilities.
*   `github.com/mattermost/mattermost/server/v8/channels/utils/testutils`: Used exclusively in test files.

### External Dependencies
*   **Testing**: `github.com/stretchr/testify/assert` and `github.com/stretchr/testify/require` are used across all test files.
*   **Encoding**: `golang.org/x/text/encoding/unicode` and `golang.org/x/text/transform` are used in `local.go` for content detection (specifically UTF-16 BOM handling).

### Runtime Dependencies (Standard Library)
*   **Network**: `net/http`, `net/url`, `net/http/httptest`.
*   **Crypto**: `crypto/hmac`, `crypto/sha1` (in `atmos_camo.go`).
*   **I/O**: `io`, `bufio`, `bytes`.
*   **Concurrency**: `sync`.

## Code Organization & Layering

```mermaid
classDiagram
    class ImageProxy {
        +MakeImageProxy()
        +GetImage(w, r)
        +GetImageDirect()
        +GetProxiedImageURL()
        +OnConfigChange()
        -makeBackend()
    }

    class ImageProxyBackend {
        <<interface>>
        +GetImage(w, r)
        +GetImageDirect()
    }

    class LocalBackend {
        +GetImage()
        +GetImageDirect()
        -ServeImage()
        -isSVGContent()
        -peekContentType()
    }

    class AtmosCamoBackend {
        +GetImage()
        +GetImageDirect()
        -getAtmosCamoImageURL()
    }

    class contentTypeRecorder {
        <<Wrapper>>
        -filename
        +WriteHeader(statusCode)
    }

    ImageProxy --> ImageProxyBackend : uses
    ImageProxy <|-- LocalBackend : implements
    ImageProxy <|-- AtmosCamoBackend : implements
    LocalBackend --> contentTypeRecorder : uses
```

## Security & Validation Logic
The code structure reveals specific security validation patterns embedded within the components:

*   **Content Validation (`local.go`)**: The `contentTypeMatches` function enforces a whitelist of allowed image types. The `isSVGContent` function performs deep inspection of byte streams to detect SVG signatures, including UTF-16 variants, to bypass header spoofing.
*   **Header Security**: The `contentTypeRecorder` struct structurally enforces security headers by overriding the `WriteHeader` method of the standard `http.ResponseWriter`.
*   **URL Signing (`atmos_camo.go`)**: The `getAtmosCamoImageURL` function encapsulates the logic for generating HMAC-SHA1 digests, isolating cryptographic operations from the main service flow.

## Testing Architecture
The module employs a table-driven testing strategy across all test files (`local_test.go`, `atmos_camo_test.go`, `imageproxy_test.go`).
*   **Mock Servers**: Uses `net/http/httptest` to simulate upstream image servers for testing edge cases (timeouts, error codes, malformed content).
*   **Helper Factories**: Test-specific factories (`makeTestLocalProxy`, `makeTestAtmosCamoProxy`) create configured instances to isolate units under test.


---

## Summary

# Code Structure Documentation: `server/platform/services/imageproxy`
