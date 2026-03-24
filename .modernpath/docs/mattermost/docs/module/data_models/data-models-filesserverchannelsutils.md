# Data Models: server/channels/utils

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/utils`

---

# Data Models Documentation: `server/channels/utils`

## Overview
The `server/channels/utils` module provides a collection of in-memory data structures, types, and configuration schemas used to support the Channels Core subsystem. This module does not define persistent database schemas or migration patterns. Instead, it focuses on transient data models required for utility operations such as data merging, image processing, license validation, HTTP caching, and time formatting.

The data structures defined here are primarily used for:
*   **State Management:** Holding state during complex operations (e.g., GIF decoding, merge processes).
*   **Configuration:** Defining how utilities should behave (e.g., merge filters, retry strategies).
*   **IO Handling:** Wrapping standard library types to add specific constraints or error handling.
*   **Policy Mapping:** Defining static mappings for authorization logic via JSON configuration.

---

## Core Utility Data Structures

### `MergeConfig`
*   **File:** `server/channels/utils/merge.go`
*   **Type:** `struct`
*   **Description:** Configuration structure for the merge process. It is used to customize the behavior of the generic deep merge utility.
*   **Attributes:**
    *   Holds optional filters (specifically `StructFieldFilter` callbacks) to control field merging.

### `Range`
*   **File:** `server/channels/utils/random.go`
*   **Type:** `struct`
*   **Description:** Defines a numeric range used for random integer generation.
*   **Attributes:**
    *   `Begin` (int): The start of the range.
    *   `End` (int): The end of the range.

### `RequestCache`
*   **File:** `server/channels/utils/utils.go`
*   **Type:** `struct`
*   **Description:** Holds cached data for HTTP requests to support conditional requests using ETags.
*   **Attributes:**
    *   `body`: The cached response body.
    *   `date`: The date associated with the cached response.
    *   `ETag key`: The key used for ETag validation.

### `LimitedReaderWithError`
*   **File:** `server/channels/utils/file.go`
*   **Type:** `struct`
*   **Description:** A wrapper around `io.LimitedReader` that enforces a byte limit on read operations and returns a specific error (`ErrSizeLimitExceeded`) when the limit is reached.
*   **Attributes:**
    *   Wraps an `io.LimitedReader`.
    *   Associated with the global error variable `ErrSizeLimitExceeded`.

### `FormattedPostTime`
*   **File:** `server/channels/utils/time.go`
*   **Type:** `struct`
*   **Description:** Contains string representations of time components and the original `time.Time` object, used for localized time display.
*   **Attributes:**
    *   String representations of time parts (year, month, day, hour, minute, timezone).
    *   The original `time.Time` object.

---

## License & Security Data Structures

### `LicenseValidatorIface`
*   **File:** `server/channels/utils/license.go`
*   **Type:** `interface`
*   **Description:** Defines the contract for license validation, allowing for dependency injection or mocking.
*   **Methods:**
    *   `LicenseFromBytes`: Validates a byte slice as a license.
    *   `ValidateLicense`: Decodes and verifies a signed license.

### `LicenseValidatorImpl`
*   **File:** `server/channels/utils/license.go`
*   **Type:** `struct`
*   **Description:** Concrete implementation of `LicenseValidatorIface` that handles RSA signature verification.
*   **Dependencies:**
    *   Uses `model.License` and `model.AppError` from the public model package.

### Embedded Public Keys
*   **File:** `server/channels/utils/license_public_key.go`
*   **Type:** `variable` (byte slice)
*   **Description:** Embedded cryptographic keys used for license verification.
*   **Attributes:**
    *   `productionPublicKey`: Byte slice containing the production public key.
    *   `testPublicKey`: Byte slice containing the test public key.

---

## Image Processing Data Structures

### `decoder`
*   **File:** `server/channels/utils/imgutils/gif.go`
*   **Type:** `struct`
*   **Description:** Holds the state for decoding a GIF file, specifically optimized for counting frames without loading full image data.
*   **Attributes:**
    *   `reader`: The source reader.
    *   `dimensions`: Image width and height.
    *   `color tables`: Global and local color table data.
    *   `frame count`: The cumulative count of frames processed.

### `blockReader`
*   **File:** `server/channels/utils/imgutils/gif.go`
*   **Type:** `struct`
*   **Description:** Implements a buffered reader for GIF data sub-blocks, used to feed the LZW decompressor.
*   **Attributes:**
    *   Buffer for holding block data.

### `reader`
*   **File:** `server/channels/utils/imgutils/gif.go`
*   **Type:** `interface`
*   **Description:** An interface combining `io.Reader` and `io.ByteReader` to avoid buffering if the source already supports `ReadByte`.

---

## Text Processing Data Structures

### `notificationRenderer`
*   **File:** `server/channels/utils/markdown.go`
*   **Type:** `struct`
*   **Description:** A custom renderer for the goldmark library that converts Markdown AST nodes into plain text.
*   **Attributes:**
    *   Implicitly manages state for the rendering process (buffer, etc.) via method receivers.

### Regular Expression Variables
*   **File:** `server/channels/utils/markdown.go`
*   **Type:** `regexp`
*   **Description:** Pre-compiled regular expressions used for text preprocessing.
*   **Attributes:**
    *   `relLinkReg`: Identifies relative markdown links.
    *   `blockquoteReg`: Identifies blockquote patterns.

---

## Configuration & Policy Data Structures (JSON)

### `PolicyMapping`
*   **File:** `server/channels/utils/policies-roles-mapping.json`
*   **Type:** `map` (JSON Object)
*   **Description:** Defines the mapping between restriction policies (e.g., `restrictTeamInvite`) and permission states for user roles.
*   **Schema:**
    *   Keys: Restriction policy names (e.g., `restrictTeamInvite`, `restrictPublicChannelCreation`).
    *   Values: Objects mapping restriction levels (e.g., `all`, `team_admin`) to arrays of `PermissionRule` objects.

### `PermissionRule`
*   **File:** `server/channels/utils/policies-roles-mapping.json`
*   **Type:** `object`
*   **Description:** Defines a specific rule within the policy mapping.
*   **Attributes:**
    *   `roleName`: The role affected by the rule (e.g., `team_user`).
    *   `permission`: The specific permission string (e.g., `invite_user`).
    *   `shouldHave`: Boolean indicating if the role should possess the permission.

---

## Static Data & Test Fixtures

### `FuzzyStringsPosts`
*   **File:** `server/channels/utils/textgeneration.go`
*   **Type:** `var` (slice of strings)
*   **Description:** A slice of strings containing complex Markdown examples (tables, code blocks, lists) used for testing post rendering logic.

### Constants
*   **File:** `server/channels/utils/textgeneration.go`
*   **Type:** `const`
*   **Description:** Character set constants for string generation.
    *   `ALPHANUMERIC`: String containing a-z, A-Z, 0-9.
    *   `LOWERCASE`: String containing a-z.

### Test Helper Structures
*   **File:** `server/channels/utils/markdown_test.go`, `utils_test.go`, `fileutils/fileutils_test.go`, `archive_test.go`
*   **Description:** Various structs defined solely for unit testing purposes.
    *   `stripMarkdownTestCase`: Defines test name, input, and expected output for markdown stripping.
    *   `testCase`: Defines input/output scenarios for file finding and path sanitization.
    *   `ecdsaSignature`: Used in `api_test.go` to unmarshal ASN.1 encoded ECDSA signature components (R and S).

---

## Type Definitions

### `StructFieldFilter`
*   **File:** `server/channels/utils/merge.go`
*   **Type:** `type` (callback function)
*   **Description:** A callback function type used to determine if a specific struct field should be merged or skipped during the merge process.


---

## Summary

# Data Models Documentation: `server/channels/utils`
