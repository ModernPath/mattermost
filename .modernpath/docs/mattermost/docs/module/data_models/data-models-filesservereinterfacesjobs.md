# Data Models: server/einterfaces/jobs

**Tier:** module
**Angle:** data_models
**Target:** `server/einterfaces/jobs`

---

# Data Models Documentation: `server/einterfaces/jobs`

## Overview
This module serves as an abstraction layer for the Job Scheduler subsystem. From a data structures perspective, this module **does not define concrete database schemas, entity fields, or persistence logic**. Instead, it defines a collection of **Interface contracts** that dictate the creation and interaction of job-related components.

The module relies entirely on external data types defined in `github.com/mattermost/mattermost/server/public/model` to represent actual job data (e.g., `model.Worker`, `model.Job`).

## Defined Data Structures (Interfaces)
The following data structures are explicitly defined within this module. These are Go interfaces that act as contracts for job factories and schedulers.

| Interface Name | Source File | Purpose (Data Perspective) |
| :--- | :--- | :--- |
| **`MessageExportJobInterface`** | `message_export.go` | Contract for creating components (`model.Worker`, `Scheduler`) for message export tasks. |
| **`LdapSyncInterface`** | `ldap_sync.go` | Contract for creating components (`model.Worker`, `Scheduler`) for LDAP synchronization tasks. |
| **`AccessControlSyncJobInterface`** | `access_control.go` | Contract for creating components (`model.Worker`, `Scheduler`) for access control synchronization. |
| **`ElasticsearchIndexerInterface`** | `elasticsearch.go` | Contract for creating a `model.Worker` for Elasticsearch indexing. |
| **`ElasticsearchAggregatorInterface`** | `elasticsearch.go` | Contract for creating components (`model.Worker`, `Scheduler`) for Elasticsearch aggregation. |
| **`CloudJobInterface`** | `cloud_interface.go` | Contract for creating components (`model.Worker`, `Scheduler`) for cloud-related jobs. |
| **`DataRetentionJobInterface`** | `data_retention.go` | Contract for creating components (`model.Worker`, `Scheduler`) for data retention tasks. |
| **`Scheduler`** | `scheduler.go` | Core interface defining the contract for job scheduling operations, returning `*model.Job` and time data. |
| **`IndexerJobInterface`** | `indexer_interface.go` | Contract for creating a `model.Worker` for generic indexing tasks. |

## External Data Dependencies
This module does not define its own entity schemas but depends on the following external data types to function. The specific fields or attributes of these types are **not defined in this module**.

### Core Types
*   **`model.Worker`**: Used as the return type for `MakeWorker` methods across almost all interfaces. Represents the entity that performs the job logic.
*   **`Scheduler`**: A local interface type returned by `MakeScheduler` methods. (Note: In `scheduler.go`, `Scheduler` is the interface being defined).
*   **`model.Job`**: Returned by the `ScheduleJob` method in the `Scheduler` interface. Represents the scheduled job entity.
*   **`model.AppError`**: Returned alongside `model.Job` by the `ScheduleJob` method to indicate operation status.

### Standard Library Types
*   **`time.Time`**: Used by the `Scheduler.NextScheduleTime` method to calculate and return the next execution timestamp.

## Persistence and Schemas
*   **Database Schemas:** Not determined from available code. (This module contains only interface definitions).
*   **Entity Relationships:** Not determined from available code. (No relationships are explicitly defined within these interface files).
*   **Validation Rules:** Not determined from available code. (No validation logic is present in these interface definitions).
*   **Indexes:** Not determined from available code.
*   **Caching Strategies:** Not determined from available code.

## Data Interaction Patterns
The module defines a standard pattern for data interaction via the **Factory Pattern**, specifically how job data structures are instantiated:

1.  **Worker Creation:** Most interfaces define a `MakeWorker()` method that returns a `model.Worker`.
2.  **Scheduler Creation:** Most interfaces define a `MakeScheduler()` method that returns a `Scheduler` interface.
3.  **Job Execution:** The `Scheduler` interface defines `ScheduleJob()`, which accepts context and configuration and returns a populated `*model.Job` struct.


---

## Summary

# Data Models Documentation: `server/einterfaces/jobs`
