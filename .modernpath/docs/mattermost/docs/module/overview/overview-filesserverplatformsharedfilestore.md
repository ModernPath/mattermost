# Overview: server/platform/shared/filestore

**Tier:** module
**Angle:** overview
**Target:** `server/platform/shared/filestore`

---

# Module Overview: File Storage Abstraction Layer

## Executive Summary

This module provides a centralized abstraction layer for file storage operations within the Platform Services subsystem. It enables the application to persist and manage data using either a local server filesystem or S3-compatible object storage (such as AWS S3 or MinIO) through a unified interface. By decoupling the application logic from specific storage implementations, the module ensures that file operations—such as reading, writing, moving, and listing—remain consistent regardless of the underlying physical storage medium.

The system is designed to support diverse deployment environments, offering specific capabilities for cloud-hosted setups. It handles critical operational requirements such as server-side encryption for compliance, timeout enforcement for long-running read operations, and custom authentication mechanisms for managed cloud environments. Additionally, the module includes robust testing infrastructure to validate the reliability of both local and remote storage backends.

## System Purpose

Based on the explicit code definitions provided in the analysis, the module serves the following technical purposes:
*   **Abstraction:** To define a standard interface (`FileBackend`) for file storage operations, allowing the application to switch between storage drivers transparently.
*   **Local Persistence:** To provide a backend implementation that persists data directly to the local server filesystem with support for recursive directory traversal and zip archiving.
*   **Cloud Persistence:** To provide a backend implementation that persists data to S3-compatible object storage, including support for path prefixes, SSL/TLS configuration, and server-side encryption.
*   **Factory Management:** To automate the instantiation of the correct storage backend based on system configuration, including special handling for export workflows.

**Note:** Specific business goals or user-facing value propositions (e.g., "improving user collaboration") are not explicitly documented in the codebase.

## Key Capabilities and Features

The module implements the following capabilities based on the available code:

### Storage Options
*   **Multi-Backend Support:** Supports both Local Filesystem and S3-compatible storage drivers.
*   **S3 Compatibility:** Integrates with AWS S3, MinIO, and other S3-compatible services using the `minio-go` client library.
*   **Export Workflows:** Provides specific factory functions (`NewExportFileBackend`) to create storage instances optimized for export jobs, explicitly bypassing certain cloud services (Bifrost).

### Security & Compliance
*   **Server-Side Encryption (SSE):** Supports encryption for S3 storage, enabled only when the feature is active in configuration and the compliance feature flag is set.
*   **Cloud Authentication:** Includes custom transport and credential providers (`customTransport`, `customProvider`) to support architectures where a central gateway (like Mattermost Cloud) handles authentication, removing the need to store local secrets.
*   **TLS Enforcement:** Mandates a minimum TLS version of 1.2 for S3 connections.

### File Operations
*   **Standard Manipulation:** Supports reading, writing, copying, moving, and removing files.
*   **Directory Management:** Supports listing directory contents recursively (with a maximum depth limit of 50 to prevent infinite loops) and removing entire directories.
*   **Archiving:** Includes the ability to create zip archives of files and directories.
*   **Timeout Handling:** Enforces timeouts on read operations to prevent system hangs, utilizing context cancellation.

### Connectivity & Reliability
*   **Connection Testing:** Provides functionality to verify connectivity and bucket/directory existence upon initialization.
*   **Prefix Support:** Allows S3 backends to operate within specific path prefixes, restricting operations to a subset of the bucket.

## Target Audience/Users
*Not explicitly documented in the codebase.*

## Business Domain Context
Inferred from module names and code structures, this module operates within the **Platform Services** subsystem of a software platform (indicated by references to "Mattermost"). It manages the **Data Persistence** domain, specifically handling unstructured data (files) required by the application. It supports both **On-Premise** deployments (via Local backend) and **Cloud** deployments (via S3 backend).

## High-Level Architecture

The architecture follows a Factory and Strategy pattern, where the application interacts with a generic interface while the specific storage strategy is determined at runtime.

```mermaid
graph TD
    App[Application / Platform Services] -->|Uses| Factory[File Backend Factory]
    
    Factory -->|Instantiates| Interface[FileBackend Interface]
    
    subgraph Storage Implementations
        Interface -->|Implements| Local[LocalFileBackend]
        Interface -->|Implements| S3[S3FileBackend]
    end
    
    subgraph Storage Media
        Local -->|Reads/Writes| Disk[Local Filesystem]
        S3 -->|Reads/Writes| Cloud[S3 / MinIO Object Storage]
    end
    
    subgraph Cloud Extensions
        S3 -.->|Uses for Proxying| Transport[customTransport]
        S3 -.->|Uses for Auth| Provider[customProvider]
    end
```

**Components:**
*   **FileBackend Interface:** The contract defining all file operations (Read, Write, List, etc.).
*   **LocalFileBackend:** Concrete implementation for local disk storage.
*   **S3FileBackend:** Concrete implementation for cloud object storage.
*   **Factories:** Logic to select and configure the backend based on `FileBackendSettings`.
*   **Cloud Extensions:** Custom overrides to support proxying and credential-less operation in specific cloud environments.

## Technology Stack Summary

*   **Languages:** Go, YAML
*   **Primary Libraries:**
    *   `minio-go/v7`: Client for S3-compatible object storage.
    *   `pkg/errors`: Enhanced error handling and context wrapping.
    *   `testify/mock`: Framework for generating mock objects for unit testing.
*   **Standard Libraries:** `archive/zip`, `crypto/tls`, `io`, `context`, `os`, `path/filepath`.

## Key Metrics and Constraints
*   **Scale Constraint:** Recursive directory listing is hard-limited to a maximum depth of 50 to prevent infinite loops.
*   **Code Volume:** The module consists of approximately 3,795 lines of code across 10 files.
*   **Complexity:** The S3 storage implementation is assessed as high complexity due to custom transport logic, timeout handling, and cloud environment integration.


---

## Summary

# Module Overview: File Storage Abstraction Layer
