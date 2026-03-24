# Data Models: server/platform/shared/filestore

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/shared/filestore`

---

# Data Models Documentation

## Module Overview
The `server/platform/shared/filestore` module provides an abstraction layer for file storage operations. It defines the data structures and interfaces required to interact with different storage backends (Local Filesystem and S3-compatible Object Storage) transparently.

The module does not utilize a relational database schema. Persistence is handled either via the local operating system filesystem or remote S3-compatible object storage. The "schema" in this context is defined by the configuration structures and the interfaces that standardize file operations.

## Core Interfaces

The module relies on the following interfaces to define the contract for data access and manipulation:

### `FileBackend`
*   **Type:** Interface
*   **Purpose:** The primary abstraction for file storage operations. It defines methods for file manipulation (reading, writing, moving, copying, removing) and directory traversal.
*   **Defined In:** `filesstore.go`

### `FileBackendWithLinkGenerator`
*   **Type:** Interface
*   **Purpose:** Extends the `FileBackend` interface to add the capability to generate public access links for files.
*   **Defined In:** `filesstore.go`

### `ReadCloseSeeker`
*   **Type:** Interface
*   **Purpose:** An interface combining `io.ReadCloser` and `io.Seeker`. It defines the contract for readable file streams, allowing for reading, closing, and seeking within a file data stream.
*   **Defined In:** `filesstore.go`

## Configuration Data Structures

### `FileBackendSettings`
*   **Type:** Struct
*   **Purpose:** Configuration struct containing all necessary parameters to initialize a file backend.
*   **Attributes:**
    *   Credentials and connection details (explicit content not detailed in analysis).
    *   Driver type indicators (Local vs S3).
*   **Behavior:**
    *   Includes a method `CheckMandatoryS3Fields` which validates required S3 fields and sets the default endpoint to `s3.amazonaws.com` if missing.
*   **Defined In:** `filesstore.go`

## Implementation Data Structures

These structures hold the state and connection details for specific storage implementations.

### `LocalFileBackend`
*   **Type:** Struct
*   **Purpose:** Implements the file storage backend for the local operating system filesystem.
*   **Attributes:**
    *   Directory path: Used as the root for all file operations.
*   **Persistence:** Local OS Filesystem.
*   **Defined In:** `localstore.go`

### `S3FileBackend`
*   **Type:** Struct
*   **Purpose:** Implements the file storage backend for S3-compatible object storage services.
*   **Attributes:**
    *   Connection details: Endpoint, access keys, bucket name.
    *   Configuration: SSL settings, region, server-side encryption settings.
    *   Client: The minio-go client instance.
*   **Persistence:** S3-compatible Object Storage (e.g., AWS S3, MinIO).
*   **Defined In:** `s3store.go`

## Infrastructure & Helper Data Structures

### `s3WithCancel`
*   **Type:** Struct
*   **Purpose:** Wrapper around `s3.Object` that adds context cancellation and timeout capabilities to S3 read operations.
*   **Attributes:**
    *   S3 Object reference.
    *   Context and Timer for timeout management.
*   **Defined In:** `s3store.go`

### `customTransport`
*   **Type:** Struct
*   **Purpose:** An HTTP `RoundTripper` that modifies request URLs to redirect traffic to a specific proxy host and scheme.
*   **Attributes:**
    *   Target host and scheme for redirection.
*   **Defined In:** `s3_overrides.go`

### `customProvider`
*   **Type:** Struct
*   **Purpose:** A credentials provider that returns empty values, allowing the Minio client to operate without local secrets (delegating auth to a proxy).
*   **Defined In:** `s3_overrides.go`

### `s3Trace`
*   **Type:** Struct
*   **Purpose:** Helper for logging S3 client traces. Implements `io.Writer`.
*   **Defined In:** `s3store.go`

## Error Data Structures

The module defines custom error types to represent specific failure states in the storage layer.

### `S3FileBackendAuthError`
*   **Type:** Struct
*   **Purpose:** Represents an authentication failure when connecting to S3.
*   **Attributes:**
    *   Detailed error message.
*   **Defined In:** `s3store.go`

### `S3FileBackendNoBucketError`
*   **Type:** Struct
*   **Purpose:** Represents an error where the specified S3 bucket does not exist or cannot be accessed.
*   **Defined In:** `s3store.go`

## Test Data Structures

The following structures are defined within test files or generated mocks to support unit testing.

### `FileBackendTestSuite`
*   **Type:** Struct
*   **Purpose:** Contains settings and the backend instance for running the testify test suite.
*   **Defined In:** `filesstore_test.go`

### `fauxCloser`
*   **Type:** Struct
*   **Purpose:** A mock implementation used in testing to simulate the closing behavior of an S3 object with context cancellation support.
*   **Defined In:** `s3store_test.go`

### Mocks
*   **`FileBackend`**: Autogenerated mock for the `FileBackend` interface.
*   **`ReadCloseSeeker`**: Autogenerated mock for the `ReadCloseSeeker` interface.
*   **`FileBackendWithLinkGenerator`**: Autogenerated mock for the `FileBackendWithLinkGenerator` interface.
*   **Location:** `mocks/` directory.

## Persistence Strategy

The module does not define database tables or SQL schemas. Persistence is managed through two primary mechanisms abstracted by the `FileBackend` interface:

1.  **Local Filesystem:** Managed by `LocalFileBackend`. It interacts directly with the OS file I/O operations.
2.  **Object Storage:** Managed by `S3FileBackend`. It persists data as objects in an S3-compatible bucket using the minio-go client library.

## Data Validation & Constraints

Based on the analysis of the provided code, the following data constraints and behaviors are explicitly implemented:

*   **S3 Configuration:** If the S3 endpoint is not explicitly configured in `FileBackendSettings`, it defaults to `s3.amazonaws.com`.
*   **Local File Permissions:** When writing files locally, parent directories are created with permissions `0750`, and new files are created with permissions `0600`.
*   **Recursive Depth:** Recursive directory listing operations enforce a maximum depth of 50 to prevent infinite loops.
*   **Encryption:** Server-side encryption (SSE) for S3 is only enabled if the feature is enabled in configuration AND the compliance feature flag is active.
*   **TLS:** S3 connections enforce a minimum TLS version of 1.2.


---

## Summary

# Data Models Documentation
