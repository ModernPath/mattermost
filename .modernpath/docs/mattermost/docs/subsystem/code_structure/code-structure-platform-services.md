# Code Structure: Platform Services

**Tier:** subsystem
**Angle:** code_structure
**Target:** `Platform Services`

---

# Platform Services - Code Structure Documentation

## Overview
The Platform Services subsystem provides shared infrastructure services and integrations. Based on the provided module documentation, the codebase is organized primarily under `server/platform/`, with distinct directories for specific services, shared components, and server-level configuration.

The subsystem is responsible for:
*   Remote cluster management and shared channels.
*   Document text extraction.
*   Image proxying.
*   Search engine abstraction.
*   File storage, caching, and telemetry.

## Directory Structure

The following directory structure is derived directly from the provided module documentation list.

```mermaid
graph TD
    Root[files] --> Server[server]
    Root --> Tools[tools]

    Server --> Platform[platform]
    Server --> Channels[channels]
    Server --> Config[config]
    Server --> Einterfaces[einterfaces]

    Platform --> Services[services]
    Platform --> Shared[shared]

    Services --> ImageProxy[imageproxy]
    Services --> Cache[cache]
    Services --> SearchEngine[searchengine]
    Services --> SharedChannel[sharedchannel]
    Services --> DocExtractor[docextractor]
    Services --> Telemetry[telemetry]
    Services --> RemoteCluster[remotecluster]
    Services --> SlackImport[slackimport]

    Shared --> FileStore[filestore]

    Channels --> App[app]
    App --> PlatformApp[platform]

    Einterfaces --> Mocks[mocks]

    Tools --> Mmgotool[mmgotool]
```

## Module Organization

### Core Services (`server/platform/services/`)
The primary functional logic for the Platform Services subsystem is contained within the `services` directory. Each subdirectory appears to correspond to a specific capability defined in the subsystem responsibilities.

*   **`remotecluster`**: Manages secure communication and data synchronization between remote Mattermost clusters.
*   **`sharedchannel`**: Handles functionality related to shared channels, working in conjunction with `remotecluster`.
*   **`docextractor`**: Responsible for extracting text content from various document formats (e.g., PDF, Office docs) for indexing and search.
*   **`imageproxy`**: Proxies and secures external image requests to improve privacy and performance.
*   **`searchengine`**: Abstracts and manages search engine backends (specifically Elasticsearch and Database) for full-text search capabilities.
*   **`telemetry`**: Handles telemetry services.
*   **`slackimport`**: Contains logic for importing data from Slack (specific responsibility not detailed in the subsystem description, but module is present).
*   **`cache`**: Manages caching services.

### Shared Components (`server/platform/shared/`)
*   **`filestore`**: Abstracts file storage management.

### Configuration & Interfaces
*   **`server/config`**: Contains server-level configuration management.
*   **`server/einterfaces/mocks`**: Contains mock implementations for interfaces (likely used for testing).

### Application Integration
*   **`server/channels/app/platform`**: Contains platform-specific application logic within the channels context.

### Tooling
*   **`files/tools`**: Contains tooling utilities.
    *   **`tools/mmgotool`**: A specific tool located within the tools directory.

## Key Components and Responsibilities

Based on the mapping of directory paths to the subsystem description:

| Module Path | Responsibility (from subsystem description) |
| :--- | :--- |
| `server/platform/services/remotecluster` | Managing secure communication and data synchronization between remote Mattermost clusters. |
| `server/platform/services/sharedchannel` | Managing secure communication and data synchronization (SharedChannel). |
| `server/platform/services/docextractor` | Extracting text content from various document formats (PDF, Office docs) for indexing and search. |
| `server/platform/services/imageproxy` | Proxying and securing external image requests to improve privacy and performance. |
| `server/platform/services/searchengine` | Abstracting and managing search engine backends (Elasticsearch, Database) for full-text search capabilities. |
| `server/platform/services/telemetry` | Telemetry services. |
| `server/platform/shared/filestore` | File storage services. |
| `server/platform/services/cache` | Caching services. |

**Note:** The subsystem description lists "Upgrader" and "AwsMeter" as responsibilities. However, corresponding module paths (e.g., `server/platform/services/upgrader`) are **not present** in the provided module documentation list. Therefore, the code structure for these components cannot be documented here.

## Architectural Patterns

*   **Service Isolation:** The architecture employs a service-oriented layout where distinct capabilities (caching, search, image proxy) are isolated into their own directories under `server/platform/services/`.
*   **Shared Abstraction:** Common infrastructure concerns, such as file storage, are placed in a `shared` directory (`server/platform/shared/`), suggesting a pattern of abstraction to allow different backend implementations.

## Dependencies and Integrations

Based on the subsystem description provided:
*   **Search Engines:** The `searchengine` module integrates with **Elasticsearch** and **Database** backends.
*   **Document Formats:** The `docextractor` module handles **PDF** and **Office docs**.

*Note: Specific external library versions, import statements, or dependency files (e.g., `go.mod`, `package.json`) were not provided in the module documentation.*

## Entry Points & Build Configuration

*   **Entry Points:** Not determined from available documentation.
*   **Build Configuration:** Not determined from available documentation.


---

## Summary

# Platform Services - Code Structure Documentation
