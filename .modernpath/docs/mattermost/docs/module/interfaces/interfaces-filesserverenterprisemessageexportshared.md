# Interfaces: server/enterprise/message_export/shared

**Tier:** module
**Angle:** interfaces
**Target:** `server/enterprise/message_export/shared`

---

# Interfaces Documentation: `server/enterprise/message_export/shared`

## Overview
The `shared` module within the Enterprise Message Export subsystem provides the core data access interfaces, state management utilities, and data transformation logic required for exporting message history. It does not expose REST or GraphQL endpoints. Instead, it defines a Go-based API for internal components (such as export workers or batch processors) to interact with the database, serialize job state, and transform raw database records into generic export formats.

This module acts as a bridge between the underlying data store (`store.Store`) and the specific export implementations (e.g., CSV, GlobalRelay), handling the abstraction of data retrieval and the enrichment of export data.

## Data Access Interfaces

The module defines a specific abstraction layer over the standard data store to facilitate export operations.

### `MessageExportStore`
**File:** `server/enterprise/message_export/shared/store.go`

This interface aggregates the specific store methods required for message export operations. It enforces dependency inversion, allowing the export logic to depend on abstractions rather than concrete database implementations.

*   **Purpose:** Provides access to Posts, Channel Member History, Channels, Compliance data, and File Info.
*   **Methods:** Implicitly defined via the interface to access `Post`, `ChannelMemberHistory`, `Channel`, `Compliance`, and `FileInfo` stores.
*   **Implementation:** The `messageExportStore` struct provides a concrete implementation by embedding the standard `store.Store`.

### `MEFileInfoStore`
**File:** `server/enterprise/message_export/shared/store.go`

A specialized interface for retrieving file information associated with posts.

*   **Method:** `GetForPost`
    *   **Purpose:** Retrieves file info for a specific post.
    *   **Options:** Supports reading from the master database and including deleted files.

### Factory Function
*   **`NewMessageExportStore`**
    *   **Purpose:** Constructor that wraps a standard `store.Store` into a `messageExportStore`.
    *   **Returns:** `messageExportStore`

## Core Processing and State Management APIs

The module exposes exported functions that handle the transformation of data and the persistence of job state.

### Data Transformation API

*   **`GetGenericExportData`**
    *   **File:** `server/enterprise/message_export/shared/export_data.go`
    *   **Signature:** `(params ExportParams) (GenericExportData, error)`
    *   **Purpose:** The main entry point for assembling raw export parameters into a structured `GenericExportData` object. It processes posts, attachments, and channel membership events.
    *   **Input:** `ExportParams` (containing batch data, metadata, time ranges, and backend interfaces).
    *   **Output:** `GenericExportData` (the top-level container for the export batch).
    *   **Side Effects:** Modifies state by processing and enriching raw data structures.

### State Serialization API

These functions manage the persistence of export job state, allowing the system to save and resume batched jobs.

*   **`JobDataToStringMap`**
    *   **File:** `server/enterprise/message_export/shared/shared.go`
    *   **Signature:** `(jobData JobData) map[string]string`
    *   **Purpose:** Serializes a `JobData` struct into a map of strings. This is designed for integration with job persistence layers that store data as string key-value pairs.
    *   **Behavior:** Only serializes fields defined in the `JobDataExported` subset; runtime fields (e.g., `BatchPath`) are excluded.

*   **`StringMapToJobDataWithZeroValues`**
    *   **File:** `server/enterprise/message_export/shared/shared.go`
    *   **Signature:** `(data map[string]string) (JobData, error)`
    *   **Purpose:** Deserializes a map of strings back into a `JobData` struct.
    *   **Behavior:** Provides default zero values for missing keys and returns errors for parsing failures.

### Metadata Management API

*   **`Metadata.UpdateCounts`**
    *   **File:** `server/enterprise/message_export/shared/shared.go`
    *   **Signature:** `(channelID string, messageCount int64, attachmentCount int64) error`
    *   **Purpose:** Updates the message and attachment counts for a specific channel within the `Metadata` object.
    *   **Validation:** Includes validation logic for metadata integrity.

## Data Contracts

The module defines several key structures that serve as data contracts between the export subsystem and the rest of the application.

### Input Parameters
*   **`ExportParams`**: Contains batch-specific data including posts, channel metadata, time ranges, and backend interfaces (`BackendParams`).
*   **`BackendParams`**: Configuration structure containing config, store interfaces, and file backends required for export operations.

### State Structures
*   **`JobData`**: Holds the complete state of a message export job, including both persisted fields (via `JobDataExported`) and transient runtime state (cursors, metrics).
*   **`JobDataExported`**: A subset of `JobData` explicitly designated for serialization.

### Output Structures
*   **`GenericExportData`**: The top-level container for the entire export batch, holding a list of `ChannelExports`, global `Metadata`, and `RunExportResults`.
*   **`ChannelExport`**: Aggregates export data for a specific channel, including posts, files, upload events, and user join/leave history.
*   **`PostExport`**: Enriches a standard `MessageExport` with export-specific details like `UserType`, `UpdatedType` (Edited/Deleted), and attachment lists.
*   **`RunExportResults`**: Aggregates statistics about the export run (counts of created/edited/deleted posts, file operations, timing).

## Dependencies and Integrations

The module integrates with other parts of the Mattermost platform through internal dependencies. No external HTTP clients or third-party API integrations are present in this module.

### Internal Platform Dependencies
*   **`github.com/mattermost/mattermost/server/public/model`**: Used for core data models (e.g., `MessageExport`, `Post`, `User`).
*   **`github.com/mattermost/mattermost/server/v8/channels/store`**: The primary database layer wrapped by `MessageExportStore`.
*   **`github.com/mattermost/mattermost/server/v8/platform/shared/filestore`**: Integration point for file backend operations.
*   **`github.com/mattermost/mattermost/server/v8/platform/shared/templates`**: Integration point for rendering export templates.
*   **`github.com/mattermost/mattermost/server/public/shared/mlog`**: Used for logging operations.

### External Libraries
*   **`github.com/pkg/errors`**: Used for error wrapping and handling.

## Error Handling
The module returns standard Go `error` objects to signal failures.
*   **Data Processing**: `GetGenericExportData` returns errors for failures in looking up channel metadata or processing post attachments.
*   **Serialization**: `StringMapToJobDataWithZeroValues` returns explicit errors for parsing failures.
*   **Validation**: `Metadata.UpdateCounts` returns errors for invalid metadata states.


---

## Summary

# Interfaces Documentation: `server/enterprise/message_export/shared`
