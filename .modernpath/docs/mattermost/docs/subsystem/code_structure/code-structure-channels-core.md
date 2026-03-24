# Code Structure: Channels Core

**Tier:** subsystem
**Angle:** code_structure
**Target:** `Channels Core`

---

# Code Structure Documentation: Channels Core

## Subsystem Overview

The **Channels Core** subsystem is located within the `server/channels` directory. It serves as the central hub for the application's primary business logic, handling core features such as users, teams, and posts. The subsystem is responsible for managing the complete lifecycle of channels, complex user-channel relationships, and permissions.

From a code organization perspective, the subsystem is structured to separate business logic, interface layers (API, Web, WebSocket), and utility functions. It coordinates with external systems like search engines (OpenSearch/Elasticsearch) and remote clusters, though specific implementation details for these integrations are not detailed in the provided module documentation.

## Directory Structure

Based on the provided module documentation, the file system is organized under the root `server/channels/` with the following key directories:

```mermaid
graph TD
    A[server/channels] --> B[app]
    A --> C[api4]
    A --> D[web]
    A --> E[wsapi]
    A --> F[utils]

    B --> B1[password]
    B1 --> B1a[hashers]
    B --> B2[properties]
    B --> B3[slashcommands]
    B --> B4[imaging]
    B --> B5[email]
    B --> B6[imports]
    B --> B7[teams]
    B --> B8[oembed]
    B --> B9[users]
```

## Module Organization

The subsystem is divided into distinct top-level modules that separate concerns between business logic, client interfaces, and shared utilities.

### 1. Business Logic Layer (`app`)
The `app` directory appears to contain the majority of the domain-specific logic. It is organized into feature-based sub-modules:

*   **`app/users`**: Contains logic related to user management.
*   **`app/teams`**: Contains logic related to team management.
*   **`app/imaging`**: A module dedicated to image processing or handling. The documentation summary indicates it contains a technical overview of architecture, component organization, and code patterns, though specific patterns are not detailed in the provided summary.
*   **`app/email`**: Handles email-related functionality.
*   **`app/password/hashers`**: Specific logic for password hashing.
*   **`app/properties`**: Likely handles system or application properties.
*   **`app/slashcommands`**: Logic for processing slash commands.
*   **`app/oembed`**: Functionality for handling oEmbed requests.
*   **`app/imports`**: Logic for data import processes.

### 2. Interface Layers
The subsystem exposes its functionality through several interface channels located at the root of the `channels` directory:

*   **`api4`**: Corresponds to the "API v4 handlers" mentioned in the subsystem description. This module likely contains the versioned REST API endpoints.
*   **`web`**: Contains web controllers, likely handling HTTP requests for web views or non-API interactions.
*   **`wsapi`**: The WebSocket API module. The documentation summary identifies this as the location for "Technical Architecture & Code Organization" regarding WebSocket interfaces.

### 3. Utilities
*   **`utils`**: A directory for shared utility functions and helpers used across the subsystem.

## Key Architectural Decisions & Patterns

*   **Separation of Concerns**: The structure strictly separates the core application logic (`app`) from the delivery mechanisms (`api4`, `web`, `wsapi`).
*   **Feature-Based Organization**: Within the `app` directory, modules are grouped by feature or domain (e.g., `users`, `teams`, `email`) rather than by technical layer (e.g., controllers, services), suggesting a modular or package-by-feature approach.
*   **Nested Functionality**: Specific utilities or sub-features are nested within parent modules (e.g., `password/hashers`), indicating a hierarchical organization of related functionality.

## Cross-Module Relationships

*   **`app` to Interface Layers**: The modules within `app` (such as `users` and `teams`) presumably provide the business logic that is consumed by the interface layers (`api4`, `web`, `wsapi`) to fulfill client requests.
*   **`utils`**: The `utils` directory is positioned as a sibling to `app` and the interface layers, suggesting it is a shared dependency for the entire subsystem.

## External Dependencies and Integrations

*   **Search Engines**: The subsystem description states integration with OpenSearch/Elasticsearch for message indexing. However, the specific module responsible for this integration or the dependency configuration files are not explicitly listed in the provided module documentation.
*   **Background Jobs/Remote Clusters**: The subsystem is described as coordinating with remote clusters and background jobs, but the specific code structure or modules handling these coordination tasks are not identified in the provided list.

## Entry Points

*   **API Entry Point**: `server/channels/api4`
*   **Web Entry Point**: `server/channels/web`
*   **WebSocket Entry Point**: `server/channels/wsapi`

## Build Configuration and Tooling

*   **Not determined from available documentation**: No build configuration files (e.g., `Makefile`, `package.json`, `go.mod`) were included in the provided module documentation list.


---

## Summary

# Code Structure Documentation: Channels Core
