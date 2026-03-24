# Interfaces: server/platform/shared/filestore

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/shared/filestore`

---

This documentation describes the interfaces and integration points for the `filestore` module, which provides a unified abstraction for file storage operations across different backends (Local and S3-compatible).

## Overview

The `filestore` module acts as a storage abstraction layer. It defines a standard set of operations for file manipulation, allowing the platform to switch between local filesystem storage and S3-compatible object storage (e.g., AWS S3, MinIO) without changing application logic. It also includes specialized integration logic for Mattermost Cloud environments via proxy overrides.

## External Service Integrations

### S3-Compatible Object Storage
The module integrates with S3-compatible services using the `minio-go` client library.

*   **Protocol:** HTTP/HTTPS.
*   **Authentication:** 
    *   Standard: Access Key, Secret Key, and optional Session Token.
    *   Proxy-based: Supports a `customProvider` that returns empty credentials, delegating authentication to an upstream proxy (Bifrost).
*   **Security:** 
    *   Enforces a minimum of **TLS 1.2** for all encrypted connections.
    *   Supports **Server-Side Encryption (SSE)** when configured and enabled via compliance feature flags.
    *   Provides a `SkipVerify` option to allow self-signed certificates (primarily for testing or internal MinIO instances).
*   **Connection Parameters:**
    *   `Endpoint`: The S3 service URL (defaults to `s3.amazonaws.com`).
    *   `Bucket`: The target container for files.
    *   `Region`: The AWS region (e.g., `us-east-1`).
    *   `PathPrefix`: An optional prefix applied to all object keys.

### Mattermost Cloud (Bifrost) Integration
For cloud-specific deployments, the module implements a custom integration pattern to route traffic through a gateway.

*   **Custom Transport (`customTransport`):** An `http.RoundTripper` that intercepts S3 requests and redirects them to a specific host and scheme defined in the transport configuration.
*   **Credential Delegation:** Uses a dummy provider to satisfy the S3 client's requirements while allowing the gateway to handle actual signing and authentication.

## Core Interfaces

The module defines several Go interfaces that serve as the primary integration points for other platform services.

### `FileBackend`
The main interface for file operations.
*   **Read Operations:** `Reader(path string)`, `ReadFile(path string)`, `FileExists(path string)`, `FileSize(path string)`, `FileModTime(path string)`.
*   **Write Operations:** `WriteFile(fr io.Reader, path string)`, `AppendFile(fr io.Reader, path string)`.
*   **Management:** `CopyFile(oldPath, newPath string)`, `MoveFile(oldPath, newPath string)`, `RemoveFile(path string)`, `RemoveDirectory(path string)`.
*   **Traversal:** `ListDirectory(path string)`, `ListDirectoryRecursively(path string)`.
*   **Archiving:** `ZipReader(path string)` (Returns an `io.ReadCloser` for a zipped version of the target).

### `ReadCloseSeeker`
A composite interface used for streaming file data.
*   **Composition:** Combines `io.Reader`, `io.Closer`, and `io.Seeker`.

### `FileBackendWithLinkGenerator`
An extension of the base backend interface.
*   **Method:** `GeneratePublicLink(path string) (string, time.Duration, error)`.
*   **Purpose:** Generates a temporary, signed URL for public access to a specific file.

## Configuration & Initialization

Backends are instantiated via factory functions based on the `FileBackendSettings` struct.

### `FileBackendSettings`
This structure defines how the system integrates with the chosen storage provider:
*   **DriverName:** Either `local` or `amazons3`.
*   **Directory:** The root path for the `local` driver.
*   **S3 Settings:** Endpoint, Bucket, Region, AccessKey, SecretKey, SSE, SSL, and etc.

### Factory Functions
*   `NewFileBackend(settings FileBackendSettings)`: Standard initialization.
*   `NewExportFileBackend(settings FileBackendSettings)`: Specifically used for export jobs; explicitly disables Bifrost/Proxy overrides to ensure direct storage access.

## Error Handling

The module uses specific error types and patterns to communicate integration failures:

*   **`S3FileBackendAuthError`:** Returned when S3 credentials or connection testing fails due to authorization issues.
*   **`S3FileBackendNoBucketError`:** Returned when the configured S3 bucket does not exist.
*   **Context Handling:** S3 operations (specifically `Reader` and `WriteFile`) are context-aware. If a `context.Context` with a deadline is provided, the module enforces timeouts on the underlying network requests.
*   **OS Error Wrapping:** The `LocalFileBackend` wraps standard OS errors (e.g., `os.IsNotExist`) using `github.com/pkg/errors` to provide path-specific context.

## Protocols & Data Formats

*   **File Paths:** All backends normalize paths to use forward slashes (`/`), ensuring consistency between Windows-based local storage and S3 object keys.
*   **MIME Types:** The S3 implementation uses `getContentType` to determine the `Content-Type` header for uploads based on file extensions, defaulting to `application/octet-stream`.
*   **Local Permissions:**
    *   Directories created with `0750`.
    *   Files created with `0600`.


---

## Summary

This documentation describes the interfaces and integration points for the `filestore` module, which provides a unified abstraction for file storage operations across different backends (Local and S3-compatible).
