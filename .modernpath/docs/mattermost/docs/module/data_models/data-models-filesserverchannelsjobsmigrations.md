# Data Models: server/channels/jobs/migrations

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/jobs/migrations`

---

# Data Models Documentation: `server/channels/jobs/migrations`

## Overview
This module provides the data structures and persistence logic required to manage asynchronous database migration jobs within the Job Scheduler subsystem. It defines runtime structures for tracking migration progress and interacts with external persistence layers (Jobs and System tables) to manage state.

The module does not define database schemas directly but relies on external `store` and `model` packages for persistence. It explicitly defines data structures for tracking incremental migration state.

---

## Defined Data Structures

### 1. `AdvancedPermissionsPhase2Progress`
**File:** `server/channels/jobs/migrations/advanced_permissions_phase_2.go`

This struct represents the state of a specific migration job ("Advanced Permissions Phase 2"). It is designed to be serialized to JSON and stored within a Job's data field to allow resumption.

**Attributes:**

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `CurrentTable` | `string` | Indicates the table currently being processed. Valid values are `'TeamMembers'` or `'ChannelMembers'`. |
| `LastTeamID` | `string` | The ID of the last team processed (used as a cursor for batching). |
| `LastChannelID` | `string` | The ID of the last channel processed (used as a cursor for batching). |
| `LastUserID` | `string` | The ID of the last user processed (used as a cursor for batching). |

**Methods:**

*   `ToJSON() string`: Serializes the struct to a JSON string.
*   `IsValid() bool`: Validates the struct state.
    *   **Validation Rules:**
        *   `CurrentTable` must be either `'TeamMembers'` or `'ChannelMembers'`.
        *   All ID fields (`LastTeamID`, `LastChannelID`, `LastUserID`) must be valid Mattermost IDs.
*   `AdvancedPermissionsPhase2ProgressFromJSON(io.Reader) *AdvancedPermissionsPhase2Progress`: Deserializes JSON into the struct. Returns `nil` if decoding fails.

---

### 2. `Worker`
**File:** `server/channels/jobs/migrations/worker.go`

A runtime data structure that manages the execution of migration jobs. While not a persistent entity itself, it holds references to the necessary dependencies for data access and job coordination.

**Attributes:**

| Field Name | Type | Description |
| :--- | :--- | :--- |
| `name` | `string` | Identifier for the worker. |
| `stop` | `chan struct{}` | Channel used to signal graceful shutdown. |
| `stopped` | `chan struct{}` | Channel used to confirm shutdown completion. |
| `jobs` | `chan model.Job` | Channel receiving jobs to be processed. |
| `jobServer` | `jobs.JobServer` | Interface for interacting with the job scheduling system. |
| `logger` | `mlog.LoggerIFace` | Logger instance. |
| `store` | `store.Store` | Data store interface for database interactions. |
| `closed` | `atomic.Bool` | Atomic flag indicating if the worker is closed. |

---

## Referenced Persistence Entities

The following entities are not defined within this module's files but are interacted with extensively. Their schemas are managed externally (e.g., in `github.com/mattermost/mattermost/server/public/model` or the database layer).

### 1. `Job`
**Source:** Referenced in `scheduler.go`, `worker.go`, `migrations.go`, `migrations_test.go`.

Represents an asynchronous task.

**Observed Fields (via usage in this module):**

*   `CreateAt` (`int64`): Used to determine if a job is "wedged" (stuck) by checking if it is older than 1 hour.
*   `LastActivityAt` (`int64`): Used in conjunction with `CreateAt` to detect stalled jobs.
*   `Status` (`string`): Observed values include `'pending'`, `'in_progress'`, and `'error'`.
*   `Type` (`string`): Used to filter jobs (e.g., in `deleteAllJobsByTypeAndMigrationKey`).
*   `Data` (`string`): Stores the JSON-serialized progress state (e.g., `AdvancedPermissionsPhase2Progress`).

### 2. `System` Table
**Source:** Referenced in `migrations.go`, `worker.go`, `migrations_test.go`.

A key-value store used to track the completion status of migrations.

**Observed Structure:**
*   **Key:** The migration name/key (e.g., "AdvancedPermissionsPhase2").
*   **Value:** The string `'true'` indicates the migration has completed successfully.

**Behavior:**
*   When a migration finishes successfully, the worker saves an entry to this table.
*   The scheduler checks this table to determine if a migration needs to run.

---

## Entity Relationships

```mermaid
erDiagram
    JOB ||--o{ ADVANCED_PERMISSIONS_PHASE_2_PROGRESS : "stores (JSON)"
    SYSTEM_TABLE ||--|| JOB : "tracks completion status"
    
    JOB {
        int64 CreateAt
        int64 LastActivityAt
        string Status
        string Type
        string Data
    }

    ADVANCED_PERMISSIONS_PHASE_2_PROGRESS {
        string CurrentTable
        string LastTeamID
        string LastChannelID
        string LastUserID
    }

    SYSTEM_TABLE {
        string Key
        string Value
    }
```

**Relationship Descriptions:**

1.  **JOB contains ADVANCED_PERMISSIONS_PHASE_2_PROGRESS**: The `Job` entity persists the state of the `AdvancedPermissionsPhase2Progress` struct by serializing it into the `Job.Data` field as a JSON string.
2.  **SYSTEM_TABLE tracks JOB**: The `System` table acts as a registry. If a key exists in the `System` table with the value `'true'`, the corresponding migration `Job` is considered completed and will not be scheduled again.

---

## Data Validation Rules

The following validation logic is explicitly implemented within the module:

*   **Migration Progress Validation (`AdvancedPermissionsPhase2Progress.IsValid`):**
    *   The `CurrentTable` field must strictly match either `"TeamMembers"` or `"ChannelMembers"`.
    *   ID fields (`LastTeamID`, `LastChannelID`, `LastUserID`) must pass a validity check for Mattermost IDs.
*   **Job Status Validation:**
    *   In `GetMigrationState`, a job is considered "in progress" only if its status is `'pending'` or `'in_progress'`.
    *   A job status of `'error'` results in the migration being considered "unscheduled" (triggering a retry/reschedule).

---

## Persistence Patterns

*   **Stateful Batching:** Migrations do not load all data at once. They use the `Progress` struct (e.g., `LastTeamID`) to query the next batch of records, update the struct, and save it back to the `Job` record.
*   **Completion Flags:** Successful completion is persisted not just by updating the `Job` status, but by creating a permanent record in the `System` table (`Key=MigrationName`, `Value=true`).
*   **Wedged Job Recovery:** The scheduler queries `Job` records checking `CreateAt` and `LastActivityAt` timestamps. If both are older than 1 hour, the job is flagged as "wedged" (stuck), and the system attempts to reschedule it.


---

## Summary

# Data Models Documentation: `server/channels/jobs/migrations`
