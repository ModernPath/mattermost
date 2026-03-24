# Use Cases: server/channels/app/oembed

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/oembed`

---

# Use Cases Documentation: oembed Module

## Module Overview
The `server/channels/app/oembed` module provides the backend logic necessary for the system to identify URLs belonging to specific media providers (currently limited to YouTube) and retrieve structured metadata (oEmbed data) from those providers.

The module handles the business process of converting a raw URL into a provider-specific API request, validating the provider's response, and ensuring that only supported URL schemes and provider types are processed.

**Note:** This module acts as a library/service layer. It does not contain UI controllers, web routes, or event handlers. Therefore, the "User Workflows" described below represent the system-level business processes initiated when the application processes a user-submitted URL.

## User Roles and Personas
*   **Not explicitly defined in code**: The provided code does not contain role checks, permission logic, or user authentication mechanisms. It is a utility module used by the broader system.

## Key User Workflows & Business Processes

### 1. Provider Registry Initialization (Build-Time Workflow)
This is a background business process that occurs during the build phase of the application to configure which media providers are supported.

*   **Trigger:** Application build process (execution of `providers_generator.go`).
*   **Process Flow:**
    1.  The system reads the official `providers.json` specification file.
    2.  The system filters providers against a hardcoded whitelist (`supportedProviders`).
    3.  For each whitelisted provider, the system validates endpoint URLs and converts URL schemes (wildcards) into compiled regex patterns.
    4.  The system generates Go code (`providers_gen.go`) that initializes the global provider registry.
*   **Current Business Constraint:** The system currently only supports YouTube as a provider. Other providers are explicitly excluded due to a lack of required OpenGraph metadata.

### 2. URL Identification and Matching
This workflow is triggered when the system processes a URL (e.g., a user submits a link) to determine if it can be enhanced with metadata.

*   **Trigger:** The system receives a URL string.
*   **Process Flow:**
    1.  The system invokes the `FindEndpointForURL` function.
    2.  The system iterates through the globally registered providers (currently only YouTube).
    3.  The system checks if the URL matches any of the provider's specific regex patterns.
*   **Supported URL Patterns (YouTube):**
    *   Standard watch links (`youtube.com/watch`)
    *   Short links (`youtu.be`)
    *   Video links (`v/`)
    *   Playlists
    *   Shorts
    *   Embed links
    *   Live streams
*   **Outcome:**
    *   **Match:** Returns a `ProviderEndpoint` object, enabling subsequent metadata retrieval.
    *   **No Match:** Returns `nil`, indicating the URL is not a supported provider or format (e.g., YouTube home pages or non-matching URLs).

### 3. Provider API Request Construction
Once a URL is identified as belonging to a supported provider, the system constructs the specific API request required to fetch metadata.

*   **Trigger:** Successful URL matching via `FindEndpointForURL`.
*   **Process Flow:**
    1.  The system invokes the `GetProviderURL` method on the matched `ProviderEndpoint`.
    2.  The system constructs the request URL by appending the user's original URL as a query parameter.
    3.  The system enforces the `format=json` parameter to ensure the response is in JSON.
*   **Business Rule:** The request URL must strictly include `format=json` and the target `url` as query parameters.

### 4. Response Parsing and Validation
This workflow handles the data returned by the external provider, ensuring it meets the system's standards before use.

*   **Trigger:** Receipt of a JSON response stream from an oEmbed provider API.
*   **Process Flow:**
    1.  The system invokes the `ResponseFromJSON` function.
    2.  The system decodes the JSON stream into an `OEmbedResponse` struct.
    3.  The system validates the response version.
    4.  The system validates the response type.
*   **Validation Rules:**
    *   **Version Check:** The OEmbed version must be exactly "1.0". If not, the system returns an error.
    *   **Type Check:** The response type must be one of: `photo`, `video`, `link`, or `rich`. If not, the system returns an error.
*   **Outcome:** Returns a populated `OEmbedResponse` object containing metadata (Title, Author Name, Provider Name, HTML, Width, Height, etc.) or an error if validation fails.

## Business Rules & Constraints

*   **Provider Whitelisting:** Only providers explicitly listed in the `supportedProviders` variable in the generator are available. Currently, this is restricted to **YouTube**.
*   **Protocol Handling:**
    *   Schemes starting with `http://` are automatically upgraded to match both `http` and `https` protocols.
    *   Specific protocols like `spotify:` are recognized but must adhere to specific validation rules.
*   **Scheme Validation:** Provider schemes must include a domain. A path is required for all protocols except `spotify:`.
*   **Error Handling Strategy:**
    *   **Generation Phase:** Failures (I/O, parsing, regex compilation) result in a panic with wrapped errors to ensure build issues are caught immediately.
    *   **Runtime Phase:** URL parsing errors during request construction are ignored (commented as checked during generation). URL matching failures result in a `nil` return rather than an error object. Response parsing failures return explicit errors.

## Edge Cases and Error Handling

*   **Malformed Provider Schemes:** If the official provider JSON contains invalid URL schemes or missing domains/paths, the code generator will panic, preventing the build from completing.
*   **Unsupported OEmbed Versions:** If a provider returns a response with a version other than "1.0", the parsing function `ResponseFromJSON` returns an error, and the data is rejected.
*   **Invalid Content Types:** If a provider returns a type outside the allowed set (photo, video, link, rich), the parsing function returns an error.
*   **Unrecognized URLs:** URLs that do not match the compiled regex patterns (e.g., text that is not a URL, or URLs for unsupported providers) are handled gracefully by returning `nil` from `FindEndpointForURL`, allowing the system to proceed without embedding.


---

## Summary

# Use Cases Documentation: oembed Module
