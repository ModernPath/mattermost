# Interfaces: files/api

**Tier:** module
**Angle:** interfaces
**Target:** `files/api`

---

This documentation describes the interfaces and integration points for the `files/api` module. This module functions as a build-time system for generating, validating, and managing Mattermost API specifications (OpenAPI v3) rather than a runtime API server.

## Overview
The `files/api` module provides a suite of tools to assemble a unified OpenAPI v3 specification from modular YAML files, remote sources, and local Go test code. It facilitates the integration of external plugin specifications (Playbooks) and the injection of executable code examples into the final documentation.

## External Service Integrations

### GitHub Integration (Specification Extraction)
The module integrates with GitHub to retrieve remote API definitions for specific components.
*   **Service**: GitHub (Mattermost Playbooks Repository)
*   **Tool**: `api/playbooks/extract.js`
*   **Protocol**: HTTPS (Synchronous fetch)
*   **Operation**: Fetches a monolithic OpenAPI specification from a fixed GitHub URL and decomposes it into local modular files:
    *   `paths`
    *   `schemas`
    *   `responses`
    *   `securitySchemes`

## Internal Integration & Build Pipeline

The system uses a multi-stage pipeline to merge disparate data sources into the final API interface definition.

### 1. Go Code Example Injection
The system integrates actual Go test code into the API specification to provide verified "Example" snippets.
*   **Tool**: `api/server/main.go`
*   **Source**: `model/model_test` package.
*   **Matching Logic**: The tool searches for functions named `ExampleClient4_[OperationID]`.
*   **Processing**: Uses `go/ast` and `go/printer` to extract function bodies and `golang.org/x/tools/imports` to ensure correct formatting.
*   **Output**: Injects these snippets into the OpenAPI `operation` objects.

### 2. Specification Assembly (YAML Merging)
Multiple scripts manage the merging of modular interface definitions:
*   **`merge-definitions.js`**: Consolidates `schemas.yaml`, `responses.yaml`, and `securitySchemes.yaml` into a single definitions file.
*   **`merge-tags.js`**: Integrates `tags.yaml` (containing tag groups like `Playbooks`, `PlaybookRuns`, `Internal`, `Timeline`) into the main specification. It also performs a specific transformation to ensure the `paths:` field is not null.

## API Specification Standards

### Protocols & Formats
*   **Primary Format**: OpenAPI v3 (YAML).
*   **Rendering**: ReDoc is used to generate the static HTML reference materials.
*   **Linting**: Spectral is used with the `@ibm-cloud/openapi-ruleset` to enforce structural constraints.

### Interface Definitions (YAML Structure)
According to `CONTRIBUTING.md` and build scripts, the interface is defined across the following modular files:
*   **Routes**: Defined by resource type (e.g., `channels.yaml` for channel-related endpoints).
*   **Tags**: Defined in `introduction.yaml` and `playbooks/tags.yaml`.
*   **Components**:
    *   `definitions.yaml`: Global object schemas.
    *   `responses.yaml`: Standardized API responses.
    *   `securitySchemes.yaml`: Authentication mechanism definitions.

## Authentication & Authorization
*   **Implementation**: Defined in `securitySchemes.yaml`.
*   **Note**: Specific authentication methods (e.g., OAuth2, Personal Access Tokens) are managed as OpenAPI components but the exact logic is not determined from the available build-tool code.

## Error Handling (Build-time)
*   **Go Tooling**: Uses `log.Fatalf` to halt the build process if the specification cannot be parsed or if code injection fails.
*   **Node.js Tooling**: Uses console error logging and process exit codes to signal failures during YAML merging or remote extraction.
*   **Validation**: `swagger-cli` and `spectral` provide syntax and semantic validation of the interface definition during the build.

## API Versioning
*   **Strategy**: The file structure indicates versioning (e.g., `v4/source`, `v4/html/static/mattermost-openapi-v4.yaml`). 
*   **Implementation**: Versioning is handled via directory organization and file naming conventions in the repository.


---

## Summary

This documentation describes the interfaces and integration points for the `files/api` module. This module functions as a build-time system for generating, validating, and managing Mattermost API specifications (OpenAPI v3) rather than a runtime API server.
