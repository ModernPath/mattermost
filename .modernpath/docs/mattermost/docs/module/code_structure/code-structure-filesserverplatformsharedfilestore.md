# Code Structure: server/platform/shared/filestore

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/shared/filestore`

---

# Code Structure Documentation: `server/platform/shared/filestore`

## Module Overview
This module provides a pluggable file storage abstraction layer within the Platform Services subsystem. It defines a standard interface for file operations (`FileBackend`) and implements concrete drivers for local filesystem storage and S3-compatible object storage. The architecture utilizes the Factory pattern for backend instantiation and supports specific overrides for cloud environments (e.g., Mattermost Cloud) via custom transports and credential providers.

**Module Type:** Standard
**Languages:** Go, YAML
**Total Lines of Code:** 3795

---

## Directory Structure

```text
server/platform/shared/filestore/
├── .mockery.yaml                  # Configuration for generating mock interfaces
├── filesstore.go                  # Core interfaces and factory logic
├── filesstore_test.go             # Generic test suite for backend implementations
├── localstore.go                  # Local filesystem backend implementation
├── s3_overrides.go                # Custom S3 transport and credential providers
├── s3store.go                     # S3-compatible backend implementation
├── s3store_test.go                # Integration tests for S3 backend
└── mocks/                         # Auto-generated mocks for testing
    ├── FileBackend.go
    ├── FileBackendWithLinkGenerator.go
    └── ReadCloseSeeker.go
```

---

## Core Abstractions

The module centers around interfaces defined in `filesstore.go` to decouple the application logic from specific storage implementations.

### Interfaces

*   **`FileBackend`** (`filesstore.go`)
    *   **Purpose:** The primary abstraction defining the contract for file storage operations.
    *   **Methods:** Includes `Reader`, `WriteFile`, `ReadFile`, `FileExists`, `FileSize`, `CopyFile`, `MoveFile`, `RemoveFile`, `ListDirectory`, `TestConnection`, and `RemoveDirectory`.
    *   **Extension:** Extended by `FileBackendWithLinkGenerator` to add public link generation capabilities.

*   **`ReadCloseSeeker`** (`filesstore.go`)
    *   **Purpose:** A composite interface combining `io.ReadCloser` and `io.Seeker`.
    *   **Usage:** Defines the contract for readable file streams returned by backend implementations.

### Configuration

*   **`FileBackendSettings`** (`filesstore.go`)
    *   **Purpose:** Configuration struct containing parameters required to initialize a file backend (e.g., directory path for local, endpoint/keys/bucket for S3).
    *   **Key Logic:** Includes methods like `CheckMandatoryS3Fields` to validate configuration and set defaults (e.g., defaulting S3 endpoint to `s3.amazonaws.com`).

---

## Concrete Implementations

### 1. Local File Backend (`localstore.go`)

*   **Struct:** `LocalFileBackend`
*   **Responsibility:** Handles file persistence using the local operating system filesystem.
*   **Key Features:**
    *   Implements recursive directory listing with a maximum depth constraint (50 levels) to prevent infinite loops.
    *   Supports creating zip archives of files/directories via `ZipReader`.
    *   Enforces specific file permissions on write (0600 for files, 0750 for directories).
*   **Helper Functions:**
    *   `copyFile`: Internal helper for copying files while preserving permissions.
    *   `appendRecursively`: Internal helper for recursive traversal.
    *   `writeFileLocally`: Performs the actual write operation with permission enforcement.

### 2. S3 File Backend (`s3store.go`)

*   **Struct:** `S3FileBackend`
*   **Responsibility:** Provides an interface to S3-compatible object storage using the `minio-go` client library.
*   **Key Features:**
    *   Supports server-side encryption.
    *   Handles path prefixes for restricted bucket access.
    *   Implements context-aware operations with timeouts.
*   **Custom Components:**
    *   `s3WithCancel`: A wrapper struct around `s3.Object` that adds context cancellation and timeout capabilities to readers.
    *   `s3Trace`: Helper struct for logging S3 client traces.
*   **Error Types:**
    *   `S3FileBackendAuthError`: Specific error for authentication failures.
    *   `S3FileBackendNoBucketError`: Specific error for missing buckets.
*   **Factory Functions:**
    *   `NewS3FileBackend`: Standard factory checking for Cloud environment variables.
    *   `NewS3FileBackendWithoutBifrost`: Factory explicitly bypassing Bifrost support.

### 3. S3 Overrides (`s3_overrides.go`)

*   **Purpose:** Enables S3 access via a proxy service without direct local credentials.
*   **Structs:**
    *   `customTransport`: Implements `http.RoundTripper` to redirect requests to a specific proxy host and scheme.
    *   `customProvider`: Implements a credentials provider that returns empty values, delegating authentication to an upstream proxy.

---

## Factory & Configuration Logic

The module employs the **Factory Pattern** to instantiate backends based on configuration.

*   **`NewFileBackend`** (`filesstore.go`)
    *   **Role:** Main entry point for creating a `FileBackend` instance.
    *   **Logic:** Inspects settings and environment variables to determine if Bifrost (cloud service) should be used, or if a direct backend (Local/S3) is required.
*   **`NewExportFileBackend`** (`filesstore.go`)
    *   **Role:** Factory specifically for export jobs.
    *   **Constraint:** Explicitly configured to avoid using the Bifrost service.
*   **`newFileBackend`** (`filesstore.go`)
    *   **Role:** Internal factory implementation.
    *   **Logic:** Switches on the driver name (e.g., "local" vs "s3") to instantiate the specific concrete struct.

---

## Testing Infrastructure

The module utilizes a comprehensive testing strategy involving test suites, integration tests, and auto-generated mocks.

### Test Suites

*   **`FileBackendTestSuite`** (`filesstore_test.go`)
    *   **Pattern:** Test Suite Pattern (using `testify/suite`).
    *   **Coverage:** Validates common interface behaviors (Read/Write, Copy, Move, List) against both Local and S3 backends.
    *   **Setup:** Handles environment setup (temp directories, bucket creation) and teardown.

### Integration Tests

*   **`s3store_test.go`**
    *   **Focus:** S3-specific behaviors such as connectivity, timeout handling (`TestTimeout`), and SSL verification (`TestInsecureMakeBucket`).
    *   **Tools:** Uses `httptest.Server` to simulate TLS proxies for testing insecure connections.

### Mocks

*   **Generation:** Configured via `.mockery.yaml`.
*   **Mocks Directory:** `mocks/`
*   **Generated Files:**
    *   `FileBackend.go`: Mock for the primary interface.
    *   `ReadCloseSeeker.go`: Mock for the stream interface.
    *   `FileBackendWithLinkGenerator.go`: Mock for the link generation interface.

---

## Architectural Patterns

Based on the provided code analysis, the following patterns are explicitly utilized:

1.  **Factory Pattern:** Used in `filesstore.go` (`NewFileBackend`, `newFileBackend`) to abstract the creation of specific backend implementations.
2.  **Strategy Pattern:** Evident in `s3store.go` where different transport strategies (Cloud vs Standard) are selected based on environment detection.
3.  **Wrapper/Decorator Pattern:** Used in `s3store.go` with `s3WithCancel` to add timeout and context cancellation functionality to standard S3 object readers.
4.  **Adapter Pattern:** Used in `s3_overrides.go` where `customTransport` and `customProvider` adapt the S3 client's interface requirements to work with a proxy architecture.
5.  **Interface Segregation:** The core `FileBackend` interface is segregated from `FileBackendWithLinkGenerator`, allowing implementations to only implement what is needed.
6.  **Backend Implementation Pattern:** Both `LocalFileBackend` and `S3FileBackend` provide concrete implementations of the `FileBackend` interface.

---

## Dependency Graph

```mermaid
classDiagram
    class FileBackend {
        <<interface>>
        +Reader() ReadCloseSeeker
        +WriteFile() int64, error
        +FileExists() bool, error
        +TestConnection() error
    }

    class FileBackendWithLinkGenerator {
        <<interface>>
        +GeneratePublicLink() string, time.Duration, error
    }

    class ReadCloseSeeker {
        <<interface>>
        +Read() int, error
        +Seek() int64, error
        +Close() error
    }

    class LocalFileBackend {
        +directory string
    }

    class S3FileBackend {
        +client *s3.Client
        +bucket string
    }

    class FileBackendSettings {
        +DriverName string
        +Directory string
        +Endpoint string
    }

    class customTransport {
        +host string
        +scheme string
    }

    class customProvider {
        +signatureType credentials.SignatureType
    }

    FileBackendSettings --> NewFileBackend : configures
    NewFileBackend ..> FileBackend : creates
    NewFileBackend ..> LocalFileBackend : instantiates
    NewFileBackend ..> S3FileBackend : instantiates

    FileBackend <|-- LocalFileBackend : implements
    FileBackend <|-- S3FileBackend : implements
    FileBackend <|-- FileBackendWithLinkGenerator : extends

    S3FileBackend --> customTransport : uses
    S3FileBackend --> customProvider : uses
    S3FileBackend --> ReadCloseSeeker : returns (via s3WithCancel)

    note for S3FileBackend "Uses minio-go client"
    note for LocalFileBackend "Uses os & filepath"
```

---

## External Dependencies

The module relies on the following external libraries:

*   **Storage/Cloud:**
    *   `github.com/minio/minio-go/v7`: Core S3-compatible client.
    *   `github.com/minio/minio-go/v7/pkg/credentials`: Credential management.
    *   `github.com/minio/minio-go/v7/pkg/encrypt`: Server-side encryption support.
    *   `github.com/minio/minio-go/v7/pkg/s3utils`: S3 utility functions.

*   **Testing:**
    *   `github.com/stretchr/testify/assert`: Assertion library.
    *   `github.com/stretchr/testify/require`: Assertion library for halting tests.
    *   `github.com/stretchr/testify/mock`: Mocking framework.
    *   `github.com/stretchr/testify/suite`: Test suite structure.
    *   `github.com/xtgo/uuid`: UUID generation for test data.

*   **Utilities:**
    *   `github.com/pkg/errors`: Error wrapping and context.
    *   `github.com/mattermost/mattermost/server/public/model`: Internal model definitions (used for config conversion).

*   **Standard Library:**
    *   `archive/zip`: Zip file creation.
    *   `context`: Context management for timeouts.
    *   `crypto/tls`: TLS configuration.
    *   `io`, `io/fs`: Input/Output interfaces.
    *   `mime`: MIME type detection.
    *   `net/http`, `net/url`: HTTP networking.
    *   `os`, `path/filepath`: Local filesystem operations.
    *   `time`: Time handling.

---

## Code Constraints & Business Rules (Evidenced in Code)

*   **S3 Connection Testing:** If a path prefix is configured in `S3FileBackend`, connection tests must check object listing within that prefix rather than just bucket existence.
*   **TLS Enforcement:** TLS connections in `S3FileBackend.s3New` must enforce a minimum version of TLS 1.2.
*   **Read Timeouts:** Read operations in `S3FileBackend.Reader` must enforce a timeout, cancelling the context if the operation takes too long.
*   **Cloud Environment Handling:** When running in Mattermost Cloud, `newS3FileBackend` uses a custom credential provider and transport defined in `s3_overrides.go`.
*   **File Permissions:** In `LocalFileBackend`, new files must be created with permissions 0600, and parent directories with 0750.
*   **Recursive Depth:** Recursive directory listing in `LocalFileBackend` must stop after reaching a maximum depth of 50.
*   **Encryption Logic:** Server-side encryption (SSE) for S3 is only enabled if the feature is enabled in configuration AND the compliance feature flag is active.
*   **Zip Path Format:** Zip entries in `LocalFileBackend.ZipReader` must use forward slashes for paths regardless of the operating system.


---

## Summary

# Code Structure Documentation: `server/platform/shared/filestore`
