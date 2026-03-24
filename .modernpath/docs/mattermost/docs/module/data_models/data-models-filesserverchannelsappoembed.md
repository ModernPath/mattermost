# Data Models: server/channels/app/oembed

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/oembed`

---

This document details the data structures and schemas used in the `server/channels/app/oembed` module. This module handles the representation, validation, and registry of oEmbed providers and their responses.

## Data Structures

### OEmbedResponse
Defined in `oembed.go`, this structure represents the data returned by an external oEmbed provider. It supports standard metadata and media-specific fields.

| Field | Type | Description |
| :--- | :--- | :--- |
| `Type` | `string` | The resource type (e.g., photo, video, link, rich). |
| `Version` | `string` | The oEmbed version (must be "1.0"). |
| `Title` | `string` | A text title, describing the resource. |
| `AuthorName` | `string` | The name of the resource author. |
| `AuthorURL` | `string` | A URL for the resource author. |
| `ProviderName` | `string` | The name of the resource provider. |
| `ProviderURL` | `string` | The URL of the resource provider. |
| `CacheAge` | `int64` | The suggested cache lifetime in seconds. |
| `ThumbnailURL` | `string` | A URL to a thumbnail image. |
| `ThumbnailWidth` | `int` | The width of the thumbnail in pixels. |
| `ThumbnailHeight` | `int` | The height of the thumbnail in pixels. |
| `URL` | `string` | The source URL for photo types. |
| `HTML` | `string` | The HTML required to display the resource (for video/rich types). |
| `Width` | `int` | The width in pixels of the resource. |
| `Height` | `int` | The height in pixels of the resource. |

**Validation Rules:**
*   **Version:** Must be exactly `"1.0"`.
*   **Type:** Must be one of: `"photo"`, `"video"`, `"link"`, or `"rich"`.

---

### ProviderEndpoint
Defined in `endpoint.go`, this structure maps a provider's API endpoint to the URL patterns it supports.

| Field | Type | Description |
| :--- | :--- | :--- |
| `URL` | `string` | The base URL of the oEmbed provider's API. |
| `Patterns` | `[]*regexp.Regexp` | A slice of compiled regular expressions used to match content URLs. |

---

### Internal Generation Structures
Defined in `generator/providers_generator.go`, these structures are used during the build-time code generation process to parse the official `providers.json` specification.

#### oEmbedProvider
*   **Purpose:** JSON unmarshaling struct for provider-level data.
*   **Fields:** Includes provider name, website, and a slice of endpoints.

#### oEmbedEndpoint
*   **Purpose:** JSON unmarshaling struct for specific API endpoints within a provider.
*   **Fields:** Includes the API URL and supported URL schemes.

---

## Data Registries

### Global Providers Registry
Defined in `providers_gen.go`, the module maintains a global, in-memory registry of supported providers.

*   **Variable:** `providers`
*   **Type:** `[]*ProviderEndpoint`
*   **Initialization:** Populated via an `init()` function.
*   **Current Support:** Currently restricted to YouTube due to specific metadata requirements. Supported YouTube patterns include:
    *   `watch` URLs
    *   `v/` URLs
    *   `youtu.be` short links
    *   Playlists
    *   Shorts
    *   Embed URLs
    *   Live URLs

---

## Relationships and Logic

### Entity Relationship Diagram (In-Memory)

```mermaid
classDiagram
    class ProviderEndpoint {
        +String URL
        +Regexp[] Patterns
        +GetProviderURL(contentURL) String
    }

    class OEmbedResponse {
        +String Type
        +String Version
        +String HTML
        +Int Width
        +Int Height
    }

    class Registry {
        <<global>>
        +ProviderEndpoint[] providers
    }

    Registry "1" *-- "many" ProviderEndpoint : contains
    ProviderEndpoint ..> OEmbedResponse : defines request for
```

### Data Construction Patterns
*   **Provider URL Construction:** The `GetProviderURL` method (in `endpoint.go`) constructs the final API request by taking the base `ProviderEndpoint.URL` and appending query parameters:
    *   `format=json`
    *   `url=[encoded_content_url]`
*   **Matching Logic:** The `FindEndpointForURL` function iterates through the global `providers` slice and tests the provided URL against each `ProviderEndpoint.Patterns` until a match is found.

---

## Persistence and Caching
*   **Persistence:** No database schemas or migration files are present in this module. Data is handled in-memory or parsed from JSON streams.
*   **Caching:** While the `OEmbedResponse` struct contains a `CacheAge` field (as per the oEmbed spec), no specific caching implementation (e.g., Redis or local KV store) is defined within the provided files.
*   **Data Source:** The provider registry is generated from a static `providers.json` file during the build process.

## Indexes and Performance
*   **URL Matching:** Performance is dependent on iterative regex matching against the `providers` registry.
*   **Pre-computation:** Regex patterns are compiled at package initialization (`init()`) or during code generation to ensure runtime efficiency.


---

## Summary

This document details the data structures and schemas used in the `server/channels/app/oembed` module. This module handles the representation, validation, and registry of oEmbed providers and their responses.
