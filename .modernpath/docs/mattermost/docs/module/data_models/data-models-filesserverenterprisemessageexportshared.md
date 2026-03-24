# Data Models: server/enterprise/message_export/shared

**Tier:** module
**Angle:** data_models
**Target:** `server/enterprise/message_export/shared`

---

# Data Models Documentation

## Module Overview
The `server/enterprise/message_export/shared` module defines the data structures and transformation logic required for enterprise message export compliance. It is responsible for converting raw database records (posts, channels, users, files) into a generic, format-agnostic structure (`GenericExportData`) that can be serialized into various output formats (e.g., CSV, XML). The module also manages the state of export jobs through serializable data models and provides an abstraction layer for data access.

## Data Entities

### Export Output Models
These structures represent the final, enriched data format used for generating export files.

| Entity | Description | Key Attributes (from analysis) |
| :--- | :--- | :--- |
| **`GenericExportData`** | Top-level container for the entire export batch. | List of `ChannelExport`, global `Metadata`, `RunExportResults`. |
| **`ChannelExport`** | Aggregates all export data for a specific channel. | Posts, files, upload events, user join/leave history. |
| **`PostExport`** | Enriches a standard `MessageExport` with export-specific context. | `UserType`, `UpdatedType` (Edited/Deleted), attachment lists. |
| **`JoinExport`** | Represents a user joining a channel. | `UserType`, timestamp. |
| **`LeaveExport`** | Represents a user leaving a channel. | Includes `ClosedOut` flag to indicate synthetic end-of-period events. |
| **`FileUploadStartExport`** | Represents a file upload start event associated with a post. | User email, start time. |
| **`FileUploadStopExport`** | Represents the completion or failure of a file upload. | Status (e.g., Completed). |

### Job State & Metadata Models
These structures manage the persistence of export job progress and configuration.

| Entity | Description | Key Attributes (from analysis) |
| :--- | :--- | :--- |
| **`JobData`** | Holds the complete state of a message export job. | Includes persisted fields (`JobDataExported`) and transient runtime state (cursors, metrics). |
| **`JobDataExported`** | A subset of `JobData` explicitly serialized for persistence. | Fields saved to the job data store. |
| **`Metadata`** | High-level summary of the export. | Channel metadata, total message/attachment counts, export time range. |
| **`MetadataChannel`** | Specific metadata for a single channel. | Team info, display names, counts. |
| **`RunExportResults`** | Aggregates statistics about the export run. | Counts of created, edited, deleted posts; file operations; timing metrics. |
| **`WriteExportResult`** | Metrics and warnings resulting from writing an export batch. | Performance metrics, warning counts. |

### Internal & Configuration Models
Structures used to pass parameters and configuration within the subsystem.

| Entity | Description |
| :--- | :--- |
| **`BackendParams`** | Configuration and dependency injection structure containing config, store interfaces, and file backends. |
| **`ExportParams`** | Parameters passed to export functions containing batch-specific data (posts, metadata, time ranges). |
| **`ChannelMember`** | Basic user information (ID, bot status, email, username) associated with a channel. |
| **`ChannelMemberJoin`** | Represents a user joining a channel with user details and timestamp. |
| **`ChannelMemberLeave`** | Represents a user leaving a channel with user details and timestamp. |

## Enumerations

| Type | Description | Values (Implied/Explicit) |
| :--- | :--- | :--- |
| **`UserType`** | String enum defining the type of actor. | `"user"`, `"bot"` |
| **`PostUpdatedType`** | String enum defining the state of a post during export. | `"Edited"`, `"Deleted"`, `"FileDeleted"`, etc. |

## Persistence & Serialization

### Job Data Persistence
The module manages job state persistence through specific serialization functions defined in `shared.go`:
*   **`JobDataToStringMap`**: Converts a `JobData` struct into a `map[string]string` for serialization into the job's data property bag.
*   **`StringMapToJobDataWithZeroValues`**: Parses a `map[string]string` back into a `JobData` struct, providing default zero values for missing keys.

**Note:** Only fields defined in the `JobDataExported` struct are explicitly serialized to the string map. Runtime fields (e.g., `BatchPath`) are excluded from persistence.

### Data Access Abstraction
The module abstracts database interactions via interfaces defined in `store.go`:
*   **`MessageExportStore`**: Interface defining methods to access `Post`, `ChannelMemberHistory`, `Channel`, `Compliance`, and `FileInfo` stores.
*   **`MEFileInfoStore`**: Interface defining `GetForPost` for retrieving file info associated with a post (supporting options like reading from master or including deleted files).
*   **`messageExportStore`**: Concrete implementation that embeds the standard `store.Store`.

## Data Transformation Logic

The module applies specific business rules to transform raw data into the export models:

1.  **Post Editing**: Edited posts are split into two entries in the export:
    *   `EditedOriginalMsg`: Holds the pre-edited content with a new ID.
    *   `EditedNewMsg`: Holds the post-edited content with the original ID.
2.  **Synthetic Leave Events**: At the end of an export period, the system creates synthetic 'Leave' events (`LeaveExport` with `ClosedOut` flag) for users who are still channel members to close out active memberships.
3.  **Implicit Joins**: Users found in posts but missing from explicit channel history are treated as having implicit joins.
4.  **Empty Channels**: Channels with no posts but with user join/leave activity during the batch window are included in the export.

## Entity Relationships

The following diagram illustrates the composition of the primary export data structures based on the explicit definitions in the code:

```mermaid
classDiagram
    class GenericExportData {
        +List~ChannelExport~ Channels
        +Metadata Metadata
        +RunExportResults Results
    }

    class ChannelExport {
        +List~PostExport~ Posts
        +List~FileUploadStartExport~ FileStarts
        +List~FileUploadStopExport~ FileStops
        +List~JoinExport~ Joins
        +List~LeaveExport~ Leaves
    }

    class PostExport {
        +MessageExport Data
        +UserType Type
        +PostUpdatedType UpdateType
    }

    class JoinExport {
        +UserType Type
        +Timestamp
    }

    class LeaveExport {
        +Boolean ClosedOut
        +Timestamp
    }

    class FileUploadStartExport {
        +UserEmail
        +StartTime
    }

    class FileUploadStopExport {
        +Status
    }

    class Metadata {
        +List~MetadataChannel~ Channels
    }

    class JobData {
        +JobDataExported ExportedFields
        +RuntimeState
    }

    GenericExportData *-- ChannelExport : contains
    ChannelExport *-- PostExport : aggregates
    ChannelExport *-- JoinExport : aggregates
    ChannelExport *-- LeaveExport : aggregates
    ChannelExport *-- FileUploadStartExport : aggregates
    ChannelExport *-- FileUploadStopExport : aggregates
    GenericExportData *-- Metadata : contains
    JobData *-- JobDataExported : serializes
```

## Database Schema
*Note: The provided file analysis data does not contain actual database schema files (e.g., SQL migrations). The module interacts with data via the `MessageExportStore` interface, which accesses standard stores for `Posts`, `Channels`, `Users`, and `FileInfo`. No table definitions or column constraints are explicitly provided in the source analysis.*


---

## Summary

# Data Models Documentation
