# Code Structure: server/channels/app/oembed

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/oembed`

---

# Code Structure Documentation: `server/channels/app/oembed`

## Module Overview
This module implements an oEmbed provider registry and response parsing system within the Channels Core subsystem. It utilizes a code generation pattern to convert external provider specifications into type-safe Go code. The architecture separates the build-time generation logic from runtime URL matching and response parsing.

**Module Statistics:**
- **Type:** Container
- **Language:** Go
- **Files:** 5
- **Total Lines of Code:** 367

---

## Directory Structure

The module consists of a flat directory structure containing source code, generated code, and test files.

```
server/channels/app/oembed/
├── endpoint.go              # Core logic for provider endpoint matching and URL construction
├── endpoint_test.go         # Unit tests for endpoint matching logic
├── oembed.go                # Data model and parsing logic for OEmbed responses
├── providers_gen.go         # Auto-generated registry of supported providers
└── providers_generator.go   # Build-time tool for generating provider registry from JSON
```

---

## Module Organization

The code is organized into distinct functional layers:

1.  **Generation Layer (`providers_generator.go`):**
    *   A standalone build tool that reads `providers.json` (external specification).
    *   Filters providers based on a hardcoded whitelist (`supportedProviders`).
    *   Uses Go templates to output `providers_gen.go`.

2.  **Registry Layer (`providers_gen.go`):**
    *   Generated code that initializes a global `providers` slice.
    *   Populates the registry with `ProviderEndpoint` structs containing pre-compiled regex patterns.

3.  **Core Logic Layer (`endpoint.go`):**
    *   Defines the `ProviderEndpoint` structure.
    *   Implements the `FindEndpointForURL` function to match incoming URLs against the registry.
    *   Implements `GetProviderURL` to construct API request URLs.

4.  **Data Model Layer (`oembed.go`):**
    *   Defines the `OEmbedResponse` struct for JSON unmarshaling.
    *   Provides validation logic for version and type constraints.

5.  **Test Layer (`endpoint_test.go`):**
    *   Contains table-driven tests for the URL matching logic.

---

## Key Components

### Data Structures

| Name | Type | Location | Purpose |
| :--- | :--- | :--- | :--- |
| **`ProviderEndpoint`** | Struct | `endpoint.go` | Stores the provider API URL string and a slice of compiled regex patterns (`*regexp.Regexp`) for matching supported URLs. |
| **`OEmbedResponse`** | Struct | `oembed.go` | Represents the parsed OEmbed data. Includes fields for Type, Version, metadata (Title, Author, Provider), and media-specific fields (URL, HTML, Width, Height). |
| **`providers`** | Slice | `providers_gen.go` | Global slice of `*ProviderEndpoint` pointers. Initialized at runtime via the `init()` function. |
| **`oEmbedProvider`** | Struct | `providers_generator.go` | Internal struct used for unmarshaling raw provider data from the source JSON during generation. |
| **`oEmbedEndpoint`** | Struct | `providers_generator.go` | Internal struct used for unmarshaling endpoint data from the source JSON during generation. |

### Key Functions

| Name | Visibility | Location | Purpose |
| :--- | :--- | :--- | :--- |
| **`main`** | Private | `providers_generator.go` | Entry point for the generator. Orchestrates reading JSON, filtering providers, and writing generated Go code. |
| **`FindEndpointForURL`** | Exported | `endpoint.go` | Iterates through the global `providers` slice to find a `ProviderEndpoint` whose regex patterns match the input URL. Returns `nil` if no match is found. |
| **`GetProviderURL`** | Public | `endpoint.go` | Constructs the full provider API URL by appending `format=json` and `url` query parameters to the base endpoint URL. |
| **`ResponseFromJSON`** | Exported | `oembed.go` | Decodes an OEmbed response from an `io.Reader`. Validates that the version is "1.0" and the type is one of: photo, video, link, or rich. |
| **`init`** | Private | `providers_gen.go` | Package initialization function that populates the global `providers` slice with supported provider configurations (currently only YouTube). |
| **`schemeToPattern`** | Private | `providers_generator.go` | Converts oEmbed URL scheme strings (with wildcards) into compiled regex patterns. Handles protocol replacement (http -> https) and escaping. |
| **`extractEndpointsFromProvider`** | Private | `providers_generator.go` | Transforms raw `oEmbedProvider` data into `ProviderEndpoint` structs, parsing and validating URLs during the process. |

---

## Dependency Graph

### External Dependencies
*   `github.com/pkg/errors`: Used in `providers_generator.go` for wrapping errors with context during file I/O and parsing operations.
*   `github.com/stretchr/testify/assert`: Used in `endpoint_test.go` for test assertions.

### Internal Dependencies (Standard Library)
*   **`encoding/json`**: Used in `providers_generator.go` (reading specs) and `oembed.go` (parsing responses).
*   **`regexp`**: Used in `providers_generator.go` (compiling patterns), `providers_gen.go` (storing patterns), and `endpoint.go` (matching URLs).
*   **`net/url`**: Used in `providers_generator.go` (validating endpoints) and `endpoint.go` (constructing request URLs).
*   **`text/template`**: Used in `providers_generator.go` for code generation output.
*   **`io`**: Used in `oembed.go` for stream reading.
*   **`os`**: Used in `providers_generator.go` for file operations.
*   **`testing`**: Used in `endpoint_test.go`.
*   **`slices`**: Used in `providers_generator.go` for whitelist checking.
*   **`strings`**: Used in `providers_generator.go` for string manipulation during pattern generation.
*   **`fmt`**: Used in `providers_generator.go` and `oembed.go` for error formatting.

---

## Entry Points

1.  **Build-Time Entry Point:** `main` function in `providers_generator.go`.
    *   *Role:* Executes the generation logic to create `providers_gen.go`.

2.  **Runtime Entry Point:** `init` function in `providers_gen.go`.
    *   *Role:* Automatically populates the global provider registry when the package is imported.

---

## Code Patterns and Architectural Decisions

### 1. Code Generation Pattern
*   **Evidence:** `providers_generator.go` reads a JSON source and outputs `providers_gen.go` using `text/template`.
*   **Purpose:** Converts dynamic external provider specifications into static, type-safe Go code. This moves parsing and validation logic to build time, reducing runtime overhead and errors.

### 2. Registry Pattern
*   **Evidence:** `providers_gen.go` initializes a global `providers` slice. `endpoint.go` iterates over this slice to find matches.
*   **Purpose:** Centralizes the storage of provider configurations and provides a lookup mechanism (`FindEndpointForURL`) based on URL patterns.

### 3. Whitelist Filtering
*   **Evidence:** `supportedProviders` slice in `providers_generator.go` contains only "YouTube".
*   **Purpose:** Explicitly restricts which providers from the official oEmbed specification are included in the generated code.

### 4. Table-Driven Testing
*   **Evidence:** `TestFindEndpointForURL` in `endpoint_test.go` iterates over a list of test cases (URLs and expected outcomes).
*   **Purpose:** Allows comprehensive testing of various URL formats (e.g., YouTube watch, shorts, playlists) against the matching logic.

### 5. Validation at Generation Time
*   **Evidence:** `extractEndpointsFromProvider` in `providers_generator.go` uses `url.Parse` and validates schemes immediately.
*   **Purpose:** Ensures that all provider URLs in the registry are valid before the application runs, allowing runtime code to ignore URL parsing errors (as noted in `endpoint.go`).

---

## Architecture Diagrams

### Component Relationship Diagram
```mermaid
classDiagram
    class providers_generator_go {
        +main()
        +extractEndpointsFromProvider()
        +schemeToPattern()
        +supportedProviders (whitelist)
    }
    
    class providers_gen_go {
        <<generated>>
        +providers (slice)
        +init()
    }
    
    class endpoint_go {
        +ProviderEndpoint (struct)
        +FindEndpointForURL()
        +GetProviderURL()
    }
    
    class oembed_go {
        +OEmbedResponse (struct)
        +ResponseFromJSON()
    }
    
    class endpoint_test_go {
        +TestFindEndpointForURL()
    }

    providers_generator_go -->|generates| providers_gen_go
    providers_gen_go -->|populates| endpoint_go : uses providers slice
    endpoint_test_go -->|tests| endpoint_go
    endpoint_go -->|references| providers_gen_go
    oembed_go ..|independent of| endpoint_go
```

### Data Flow Diagram (URL Matching)
```mermaid
flowchart TD
    A[Client Request URL] --> B(FindEndpointForURL)
    B --> C{Iterate Global Providers}
    C -->|Match Found| D[Return ProviderEndpoint]
    C -->|No Match| E[Return nil]
    D --> F(GetProviderURL)
    F --> G[Construct API URL with Query Params]
    G --> H[Fetch OEmbed Data]
    H --> I(ResponseFromJSON)
    I --> J[Validate Version & Type]
    J --> K[Return OEmbedResponse]
```

---

## Build Configuration and Tooling
*   **Build Tooling:** Not determined from available code (specific build scripts or Makefiles are not present in the analysis data).
*   **Code Generation:** The module includes a self-contained generator (`providers_generator.go`) which acts as its own build tool. It relies on standard library packages (`text/template`, `encoding/json`) to perform its task.


---

## Summary

# Code Structure Documentation: `server/channels/app/oembed`
