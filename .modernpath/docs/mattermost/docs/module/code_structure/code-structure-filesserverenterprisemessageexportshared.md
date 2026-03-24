# Code Structure: server/enterprise/message_export/shared

**Tier:** module
**Angle:** code_structure
**Target:** `server/enterprise/message_export/shared`

---

# Code Structure Documentation: server/enterprise/message_export/shared

## Overview
The `server/enterprise/message_export/shared` module provides the foundational data models, transformation logic, and persistence utilities for the Enterprise Message Export subsystem. Its primary structural role is to act as a format-agnostic intermediate layer that converts raw database records into a structured "Generic Export" format, which can then be consumed by specific export formatters (e.g., CSV, XML).

The module is characterized by high-complexity data transformation logic and a strict separation between persistent job state and transient runtime metrics.

## Directory Organization & File Roles

The module consists of 6 files, organized by functional responsibility:

- **`shared.go`**: The core definition file. It contains the primary Data Transfer Objects (DTOs), constants for pagination, and serialization logic for job state management.
- **`export_data.go`**: Contains the business logic for data transformation. It defines the structures used to enrich raw messages with export-specific context (e.g., distinguishing between original and edited posts).
- **`store.go`**: Defines the data access abstraction layer. It uses interfaces to segregate the specific database methods required by the export process from the global store.
- **`shared_test.go` / `export_data_test.go`**: Unit tests for serialization, membership logic, and data transformation.
- **`main_test.go`**: Test harness and environment initialization.

## Key Components & Responsibilities

### 1. State Management & Serialization (`shared.go`)
The module manages export job progress through a split-state pattern:
- **`JobData`**: The primary container for job state. It includes both `JobDataExported` (persisted fields) and transient runtime metrics (e.g., `BatchPath`, `TotalPosts`).
- **`JobDataExported`**: A subset of fields explicitly designed for serialization into a string map (via `JobDataToStringMap`) for storage in the job's data property bag.
- **Pagination Logic**: Uses constants `JobDataBatchStartTime` and `JobDataBatchStartId` to implement keyset pagination based on `posts.updateat` and `posts.id`.

### 2. Data Transformation Engine (`export_data.go`)
This component orchestrates the conversion of raw models into exportable entities:
- **`GetGenericExportData`**: The central entry point that assembles `ExportParams` into a `GenericExportData` structure.
- **`PostExport`**: Enriches standard `model.MessageExport` with `UserType` (User/Bot) and `UpdatedType` (Edited/Deleted).
- **`ChannelExport`**: Aggregates posts, file uploads, and membership events (joins/leaves) for a specific channel.

### 3. Data Access Abstraction (`store.go`)
The module defines a specialized interface for data retrieval:
- **`MessageExportStore`**: An interface that wraps standard store methods for Posts, Channels, and Compliance.
- **`MEFileInfoStore`**: A specific interface for file information retrieval, allowing the CLI or worker to override behavior (e.g., including deleted files).
- **`messageExportStore`**: A concrete wrapper that embeds the standard `store.Store`.

## Code Patterns & Architectural Decisions

- **Builder/Transformation Pattern**: The module heavily utilizes transformation logic to "split" edited posts. For example, an edited post is transformed into two entries: `EditedOriginalMsg` (pre-edit content) and `EditedNewMsg` (post-edit content).
- **Interface Segregation**: The `MessageExportStore` interface ensures the export logic only depends on the subset of the database schema it actually requires.
- **Synthetic Events**: The module generates synthetic "Leave" events (`LeaveExport` with `ClosedOut: true`) to represent active memberships at the end of an export window.
- **Table-Driven Testing**: Extensively used in `shared_test.go` and `export_data_test.go` to validate complex edge cases like deactivated users and implicit channel joins.

## Dependency Graph

### Internal Dependencies
The module relies on several core Mattermost platform packages:
- `github.com/mattermost/mattermost/server/public/model`: Core data models.
- `github.com/mattermost/mattermost/server/v8/channels/store`: Database access interfaces.
- `github.com/mattermost/mattermost/server/v8/platform/shared/filestore`: File storage backends.
- `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging.

### External Dependencies
- `github.com/pkg/errors`: Error wrapping and stack traces.
- `github.com/stretchr/testify`: Testing assertions and mocking.
- `encoding/json`, `sort`, `time`: Standard library utilities for serialization and data manipulation.

## Module Relationships (Mermaid)

```mermaid
classDiagram
    class JobData {
        +JobDataExported Exported
        +string BatchPath
        +int64 TotalPosts
    }
    class JobDataExported {
        +int64 LastDonePostUpdateAt
        +string LastDonePostID
    }
    class GenericExportData {
        +[]ChannelExport Channels
        +Metadata Metadata
        +RunExportResults Results
    }
    class ChannelExport {
        +[]PostExport Posts
        +[]JoinExport Joins
        +[]LeaveExport Leaves
    }
    class MessageExportStore {
        <<interface>>
        +Post()
        +Channel()
        +FileInfo()
    }

    JobData *-- JobDataExported
    GenericExportData *-- ChannelExport
    ChannelExport *-- PostExport
    GetGenericExportData ..> GenericExportData : produces
    GetGenericExportData ..> MessageExportStore : consumes
```

## Entry Points
- **`GetGenericExportData`**: The primary function for initiating the data transformation process.
- **`JobDataToStringMap` / `StringMapToJobDataWithZeroValues`**: The entry points for persisting and restoring job state between batches.
- **`NewMessageExportStore`**: The constructor for initializing the data access layer.


---

## Summary

# Code Structure Documentation: server/enterprise/message_export/shared
