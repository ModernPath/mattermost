# Use Cases: server/platform/shared/filestore

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/shared/filestore`

---

# Use Cases Documentation: `server/platform/shared/filestore`

## Overview
This module provides a robust abstraction layer for file storage operations within the Platform Services subsystem. It enables the system to interact with different storage mediums—specifically local filesystems and S3-compatible object storage—through a unified interface (`FileBackend`). The module handles the complexities of connection management, file I/O, directory traversal, and cloud-specific authentication logic (such as Mattermost Cloud integration).

**Note:** This module is a low-level library. The "User" in these use cases refers to the parent application or system processes utilizing this storage layer, rather than an end-user interacting with a UI. No UI routes, controllers, or user-facing forms are present in the analyzed code.

---

## User Roles and Personas
**Status:** Not explicitly defined in code.

The analyzed code does not contain role-based access control (RBAC) logic, user authentication, or permission checks. It is a pure storage implementation library used by higher-level system components.

---

## Key User Journeys and Workflows

The following workflows describe how the system interacts with the filestore module to manage data.

### 1. Initialize a Storage Backend
**Trigger:** Application startup or configuration update.
**Goal:** Instantiate a concrete storage driver (Local or S3) based on system configuration.

*   **Workflow:**
    1.  The system invokes `NewFileBackendSettingsFromConfig` to translate application configuration into `FileBackendSettings`.
    2.  The system calls the factory function `NewFileBackend` (or `NewExportFileBackend` for export jobs).
    3.  The factory inspects the driver type specified in settings.
    4.  If **S3** is selected:
        *   It checks if the environment is Mattermost Cloud (via environment variable).
        *   It invokes `NewS3FileBackend` (or `NewS3FileBackendWithoutBifrost`).
        *   It initializes the Minio client with specific TLS settings (min TLS 1.2) and credentials.
    5.  If **Local** is selected:
        *   It initializes a `LocalFileBackend` with the specified directory path.
    6.  The configured `FileBackend` instance is returned for use by the application.

### 2. Verify Storage Connectivity
**Trigger:** Health checks or post-configuration validation.
**Goal:** Ensure the storage backend is accessible and writable.

*   **Workflow:**
    1.  The system calls `TestConnection` on the backend instance.
    2.  **For Local Storage:** The system attempts to write a temporary test file to the directory and then deletes it.
    3.  **For S3 Storage:**
        *   The system checks if the specified bucket exists.
        *   If a path prefix is configured, the system verifies it can list objects within that prefix to ensure permissions are correct.
        *   If the bucket does not exist, the system may attempt to create it via `MakeBucket`.
    4.  The system receives an error if connectivity fails or credentials are invalid (e.g., `S3FileBackendAuthError`).

### 3. Perform Standard File Operations (Read/Write)
**Trigger:** Application logic requiring data persistence or retrieval.
**Goal:** Store new files or retrieve existing file content.

*   **Write Workflow:**
    1.  The system invokes `WriteFile` with a path and an `io.Reader` data stream.
    2.  **For Local Storage:**
        *   Parent directories are created automatically with permissions `0750` if missing.
        *   The file is written with permissions `0600` (owner read/write only).
    3.  **For S3 Storage:**
        *   Data is streamed to the S3 bucket.
        *   Server-side encryption (SSE) is applied if configured and compliance features are enabled.
        *   The operation enforces a timeout; if exceeded, the context is cancelled.

*   **Read Workflow:**
    1.  The system invokes `Reader` or `ReadFile`.
    2.  **For S3 Storage:** The reader is wrapped in a `s3WithCancel` object to enforce timeouts and allow cancellation.
    3.  The system reads the byte stream or file content.

### 4. Manage File Lifecycle (Copy, Move, Remove)
**Trigger:** File organization, deletion, or migration tasks.
**Goal:** Manipulate file locations or remove obsolete data.

*   **Workflow:**
    1.  **Copy:** The system calls `CopyFile`. The backend reads from the source and writes to the destination.
    2.  **Move:** The system calls `MoveFile`. The backend moves the file (renames on local, copy+delete on S3), creating destination directories if necessary.
    3.  **Remove:** The system calls `RemoveFile` to delete a specific file or `RemoveDirectory` to recursively delete a directory tree.
    4.  **Existence Check:** Before operations, the system may call `FileExists` to verify the target path.

### 5. Browse and List Directory Contents
**Trigger:** Auditing, data export processing, or UI rendering of file lists.
**Goal:** Retrieve a list of files stored in a specific path.

*   **Workflow:**
    1.  The system calls `ListDirectory` for immediate children or `ListDirectoryRecursively` for a full tree.
    2.  **For Local Storage:** The system traverses the filesystem. Recursive traversal is limited to a maximum depth of 50 to prevent infinite loops.
    3.  **For S3 Storage:** The system queries the bucket for objects matching the path prefix.
    4.  A list of file paths is returned to the caller.

### 6. Generate Data Exports
**Trigger:** User or admin requests for data export.
**Goal:** Package files into a downloadable archive.

*   **Workflow:**
    1.  The system initializes a backend specifically for exports using `NewExportFileBackend` (which explicitly bypasses Bifrost services).
    2.  The system invokes `ZipReader` on a specific file or directory.
    3.  **For Local Storage:** The system creates a zip archive on the fly. Paths inside the zip are normalized to use forward slashes.
    4.  An `io.ReadCloser` stream is returned, allowing the system to stream the zip file to the requester.

### 7. Integrate with Cloud Proxy (Mattermost Cloud)
**Trigger:** Application running in a Mattermost Cloud environment.
**Goal:** Access S3 storage without managing local credentials by using a central proxy.

*   **Workflow:**
    1.  The system detects the Cloud environment during backend initialization.
    2.  Instead of standard AWS credentials, it uses a `customProvider` that returns empty credentials.
    3.  It configures a `customTransport` (HTTP RoundTripper).
    4.  When S3 requests are made, the `customTransport` intercepts them and redirects the URL to a specific proxy host/scheme defined in the transport configuration.
    5.  The proxy handles the actual authentication with S3.

---

## Business Process Flows

### Configuration Validation Flow
*   **Process:** When converting configuration to `FileBackendSettings`, the system applies specific business rules:
    *   **S3 Defaults:** If the S3 endpoint is missing, it defaults to `s3.amazonaws.com`.
    *   **Encryption:** Server-side encryption is enabled only if the configuration setting is true *and* the "Compliance" feature flag is active.
    *   **Mandatory Fields:** The system checks for mandatory S3 fields (Bucket, Access Key, Secret Key) before initialization.

### Timeout and Cancellation Flow
*   **Process:** To ensure system stability during long-running operations:
    *   When reading a file from S3, the `Reader` method wraps the object in `s3WithCancel`.
    *   A timer is started. If the operation exceeds the allowed duration, the context is cancelled, and the operation fails with a timeout error.
    *   This prevents resource leaks on the application server.

---

## Edge Cases and Error Handling

The module implements specific error handling for the following scenarios:

*   **Authentication Failures:** Returns `S3FileBackendAuthError` with detailed messages when S3 credentials are invalid.
*   **Missing Resources:** Returns `S3FileBackendNoBucketError` if the specified bucket does not exist.
*   **Network Timeouts:** Uses `context.DeadlineExceeded` logic to handle S3 operations that hang.
*   **Infinite Recursion:** Local directory listing stops after a depth of 50 to prevent stack overflow or infinite loops caused by circular symlinks.
*   **Insecure Connections:** Supports `SkipVerify` configurations for S3 to allow connections with self-signed certificates (tested in `TestInsecureMakeBucket`).
*   **Missing Directories:** Automatically creates parent directories during write operations rather than failing with "path not found".

---

## Common Usage Patterns

*   **Interface Abstraction:** Code interacts with the `FileBackend` interface, allowing the concrete implementation (Local vs. S3) to be swapped without changing business logic.
*   **Context Propagation:** Operations like `TryWriteFileContext` accept `context.Context`, enabling the application to pass deadlines and cancellation signals through the storage layer.
*   **Streaming:** The module prefers `io.Reader` and `io.ReadCloser` interfaces for file content, minimizing memory usage by avoiding loading entire files into memory when possible.
*   **Factory Instantiation:** Backends are consistently created via factory functions (`NewFileBackend`, `NewExportFileBackend`) rather than direct struct instantiation.


---

## Summary

# Use Cases Documentation: `server/platform/shared/filestore`
