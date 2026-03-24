# Overview: server/channels/app/oembed

**Tier:** module
**Angle:** overview
**Target:** `server/channels/app/oembed`

---

# Module Overview: oEmbed

## Executive Summary
This module provides the core functionality for identifying, fetching, and parsing rich media content from external sources using the oEmbed standard. It enables the application to convert standard URLs (such as links to videos) into rich previews by communicating with the respective provider's API.

Currently, the system is configured to support **YouTube exclusively**. The module automatically matches user-submitted URLs against a registry of known provider patterns, constructs valid API requests, and validates the incoming response data to ensure it meets strict version and type requirements before processing.

## Business Purpose and Goals
The specific business goals and user personas are not explicitly documented in the codebase. However, the code enforces a specific operational constraint: **only YouTube is currently supported** as an oEmbed provider. This limitation is explicitly coded due to a lack of required OpenGraph metadata from other providers, indicating a strategic decision to ensure quality and stability for the supported content type rather than offering broad, potentially broken support.

## Key Capabilities and Features
Based on the implemented code, the module provides the following capabilities:

*   **Provider URL Matching:** Automatically identifies the correct content provider for a given URL by matching against a pre-compiled registry of regex patterns (e.g., distinguishing between YouTube watch links, shorts, and playlists).
*   **API Request Construction:** Dynamically builds the correct API request URL for the identified provider, ensuring required parameters (such as `format=json` and the target `url`) are included.
*   **Response Validation:** Enforces strict compliance with the oEmbed standard by rejecting responses that do not match version '1.0' or unsupported content types (only `photo`, `video`, `link`, or `rich` are accepted).
*   **Automated Provider Registry Generation:** Includes a build-time tool that converts the official `oembed.com` provider specification into executable Go code, ensuring the registry stays synchronized with external standards.

## Target Audience/Users
Not explicitly documented in the code.

## Business Domain Context
This module operates within the **Rich Media Embedding** domain. It serves as the bridge between the application's internal link handling and external content providers. By utilizing the oEmbed open standard, it abstracts the complexity of dealing with different provider APIs, allowing the system to handle rich media (like videos and images) uniformly.

## High-Level Architecture
The module operates through a three-stage pipeline involving a generated registry, a matching engine, and a response parser:

```mermaid
graph LR
    A[Input URL] --> B(Find Endpoint)
    B --> C{Match Found?}
    C -- Yes --> D[Construct Provider URL]
    C -- No --> E[No Embed]
    D --> F[External Provider API]
    F --> G[JSON Response]
    G --> H[Parse & Validate]
    H --> I{Valid?}
    I -- Yes --> J[OEmbed Response Data]
    I -- No --> K[Error]
    
    subgraph "Build Time"
    L[providers.json] --> M[Generator Tool]
    M --> N[Generated Registry]
    end
    
    N -.-> B
```

**Components:**
*   **Generated Registry:** A pre-compiled list of supported providers and their URL patterns (currently YouTube).
*   **Matcher:** Iterates through the registry to find the corresponding provider endpoint for a specific URL.
*   **Parser:** Decodes the provider's JSON response and validates it against business rules (version 1.0, allowed types).

## Technology Stack Summary
*   **Language:** Go
*   **External Libraries:**
    *   `github.com/pkg/errors` (for error wrapping in the generator tool)
    *   `github.com/stretchr/testify/assert` (for unit testing)
*   **Internal Dependencies:**
    *   `github.com/mattermost/mattermost/server/v8/channels/app/oembed` (self-referential for code generation)
*   **Standard Library:** `encoding/json`, `net/url`, `regexp`, `text/template`, `io`, `os`, `strings`, `slices`.

## Key Metrics or Scale Information
Not determined from available code.


---

## Summary

# Module Overview: oEmbed
