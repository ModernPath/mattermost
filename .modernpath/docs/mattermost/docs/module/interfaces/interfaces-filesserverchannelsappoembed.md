# Interfaces: server/channels/app/oembed

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/oembed`

---

# Interfaces Documentation: `server/channels/app/oembed`

## Overview
This module implements the client-side logic for the **oEmbed protocol**, enabling the application to fetch rich media previews from external providers. It does not expose REST or GraphQL endpoints itself. Instead, it acts as an integration layer that constructs requests to external oEmbed provider APIs (e.g., YouTube) and parses their JSON responses.

The module utilizes a build-time code generation process to create a registry of supported providers from the official `oembed.com` specification.

## External Service Integrations

### oEmbed Providers (e.g., YouTube)
The module integrates outward with external oEmbed providers to retrieve metadata for links shared within the system.

*   **Integration Type:** HTTP Client (implied by URL construction) / JSON Consumer
*   **Provider Registry:** Supported providers are defined at build-time via `providers_generator.go`, which reads `providers.json` and generates the provider registry in `providers_gen.go`.
*   **Provider Matching:**
    *   **Function:** `FindEndpointForURL` (in `endpoint.go`)
    *   **Mechanism:** Iterates through the global registry of `ProviderEndpoint` structs. It matches input URLs against pre-compiled regex patterns associated with each provider.
    *   **Behavior:** Returns a `*ProviderEndpoint` if a match is found, or `nil` if no provider supports the URL.

## Data Contracts

### Outbound Request Format
The module constructs the API request URL sent to the external oEmbed provider.

*   **Construction Function:** `GetProviderURL` (method of `ProviderEndpoint` in `endpoint.go`)
*   **Protocol:** HTTP/HTTPS
*   **Query Parameters:**
    *   `format`: Fixed value `json`.
    *   `url`: The user-provided URL to be embedded (URL-encoded).

### Inbound Response Format
The module defines the expected structure for JSON responses received from oEmbed providers.

*   **Parsing Function:** `ResponseFromJSON` (in `oembed.go`)
*   **Input:** `io.Reader` stream containing the JSON response body.
*   **Data Structure:** `OEmbedResponse`
    *   **Standard Fields:** `Type`, `Version`, `Title`, `AuthorName`, `AuthorURL`, `ProviderName`, `ProviderURL`, `CacheAge`, `ThumbnailURL`, `ThumbnailWidth`, `ThumbnailHeight`.
    *   **Media-Specific Fields:** `URL` (for photos), `HTML` (for rich/video), `Width`, `Height`.

## Validation and Error Handling

### Response Validation
The `ResponseFromJSON` function enforces strict validation on the incoming data before returning a successful result.

*   **Version Check:** The response `Version` field must be exactly `"1.0"`. If not, an error is returned.
*   **Type Check:** The response `Type` field must be one of the following allowed values:
    *   `photo`
    *   `video`
    *   `link`
    *   `rich`
    *   If the type is unsupported, an error is returned.
*   **Decoding Errors:** Returns errors if the JSON stream cannot be decoded into the `OEmbedResponse` struct.

### Error Handling Strategy
*   **URL Matching:** The `FindEndpointForURL` function returns `nil` to indicate "no match found" rather than returning an error.
*   **Provider Generation:** The code generator (`providers_generator.go`) validates provider endpoint URLs and regex patterns at build time (using `panic` with wrapped errors for failures) to prevent runtime errors in the generated code.

## Build-Time Integration

### Provider Specification Loader
The module includes a build tool (`providers_generator.go`) that integrates with the external oEmbed specification.

*   **Input Source:** `providers.json` (the official oembed.com provider list).
*   **Filtering Logic:**
    *   Only providers listed in the `supportedProviders` whitelist are processed.
    *   **Current Constraint:** Currently, only **YouTube** is included in the generated code due to OpenGraph metadata requirements.
*   **Pattern Conversion:** Converts oEmbed URL schemes (e.g., with wildcards) into compiled Go regex patterns for runtime matching.
*   **Output:** Generates `providers_gen.go`, which initializes the global `providers` slice.


---

## Summary

# Interfaces Documentation: `server/channels/app/oembed`
