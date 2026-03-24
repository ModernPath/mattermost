# Use Cases: server/channels/jobs/migrations

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/jobs/migrations`

---

This document describes the user-facing workflows and business processes implemented in the `server/channels/jobs/migrations` module. This module primarily handles automated, background system processes rather than direct end-user interactions.

## Overview
The Migrations module provides a framework for executing long-running database transformations asynchronously. It ensures that complex data migrations (such as permission updates) are performed sequentially, safely, and with the ability to resume after a system interruption. From a business process perspective, this module guarantees data consistency during version upgrades without requiring manual intervention or significant system downtime.

## User Roles and Personas
*   **System (Automated):** Not explicitly defined as a human role, but the code implements an automated "System Administrator" persona that monitors migration health, schedules tasks, and recovers from failures.
*   **System Administrator:** While no UI routes are present in this specific module, the code provides the backend logic for migrations that would typically be initiated or monitored by a system administrator during a server upgrade.

## Key Workflows & Business Processes

### 1. Automated Sequential Migration Scheduling
The system ensures that database migrations are executed in a specific, predefined order to maintain data integrity.

*   **Trigger:** The scheduler polls the system state every 60 seconds.
*   **Process Flow:**
    1.  The scheduler retrieves the list of required migrations via `MakeMigrationsList`.
    2.  It checks the state of the current migration (Completed, In Progress, or Unscheduled).
    3.  If a migration is "In Progress," the scheduler waits.
    4.  If a migration is "Unscheduled," the scheduler creates a new background job to execute it.
    5.  Migrations are processed strictly in the order defined in the migration list.
*   **Code Evidence:** `scheduler.go` (`NextScheduleTime`, `ScheduleJob`), `migrations.go` (`GetMigrationState`).

### 2. Resumable Batch Processing (Advanced Permissions Phase 2)
For large datasets, such as team and channel memberships, the system processes data in increments to avoid locking the database or exhausting system resources.

*   **Workflow:**
    1.  The migration starts by processing the `TeamMembers` table.
    2.  Data is processed in batches with a 100ms delay between batches (`TimeBetweenBatches`) to minimize performance impact.
    3.  The system saves its progress (last processed `TeamID`, `ChannelID`, and `UserID`) into a JSON-serialized state.
    4.  Once the `TeamMembers` table is exhausted, the process automatically switches to the `ChannelMembers` table.
    5.  If the job is interrupted (e.g., server restart), the worker reads the saved JSON progress and resumes exactly where it left off.
*   **Code Evidence:** `advanced_permissions_phase_2.go` (`runAdvancedPermissionsPhase2Migration`, `AdvancedPermissionsPhase2Progress`), `worker.go` (`DoJob`).

### 3. Automatic Recovery from Stalled Migrations ("Wedged" Jobs)
The system identifies and recovers from migration jobs that have stopped making progress due to unexpected crashes or hangs.

*   **Business Rule:** A migration job is considered "wedged" (stuck) if it has shown no activity for more than 1 hour.
*   **Process Flow:**
    1.  The scheduler inspects jobs marked as "In Progress."
    2.  If `LastActivityAt` and `CreateAt` are older than 1 hour, the system treats the job as failed.
    3.  The scheduler then creates a new job to retry the migration.
*   **Code Evidence:** `scheduler.go` (`ScheduleJob` logic).

## Feature Descriptions: User Perspective

### Advanced Permissions Migration
From a user perspective, this feature ensures that complex permission structures are correctly mapped to the database during a Phase 2 upgrade. 
*   **Scope:** Updates permissions for both Teams and Channels.
*   **Validation:** The system validates that all processed entities (Teams, Channels, Users) possess valid Mattermost IDs before applying updates.
*   **Completion:** Once finished, the system records a permanent completion flag in the system configuration to prevent redundant processing.

## Sequence Diagram: Migration Lifecycle
This diagram represents the automated workflow between the Scheduler, the Worker, and the Data Store.

```mermaid
sequenceDiagram
    participant S as Scheduler
    participant ST as Store (Database)
    participant W as Migration Worker
    
    Note over S: Every 60 Seconds
    S->+ST: GetMigrationState()
    ST-->>-S: Unscheduled / Job Info
    
    S->+ST: createJob(MigrationKey)
    ST-->>-S: New Job Created
    
    W->+ST: Claim Job
    loop Batch Processing
        W->+ST: Update Data (Batch)
        W->+ST: Update Job Progress (JSON)
        ST-->>-W: Success
        Note over W: Wait 100ms
    end
    
    W->+ST: setJobSuccess()
    W->+ST: Save System Entry (MigrationKey: true)
    ST-->>-W: Finalized
```

## Edge Cases and Error Handling

| Scenario | System Response | Code Evidence |
| :--- | :--- | :--- |
| **Job Cancellation** | The worker monitors a cancellation watcher; if a stop signal is received, it immediately halts processing and marks the job as "Canceled." | `worker.go` (`DoJob`, `setJobCanceled`) |
| **Invalid Progress Data** | If the stored JSON progress is corrupted or contains invalid IDs, the migration returns an error and stops to prevent data corruption. | `advanced_permissions_phase_2.go` (`IsValid`) |
| **Job Update Failure** | If the worker cannot update the job status to "Success" in the database, it attempts to log the error and falls back to an "Error" state. | `worker.go` (`setJobSuccess`) |
| **Redundant Execution** | Before starting, the system checks the `System` table. If the migration key is already marked `true`, the migration is skipped. | `migrations.go` (`GetMigrationState`) |

## Permission and Access Control
*   **Internal Authorization:** Access control is managed internally by the Job Server. Only the authorized Job Worker can "claim" and execute a migration job.
*   **Data Validation:** The migration logic enforces data integrity by validating that all IDs (User, Team, Channel) conform to the standard Mattermost ID format before processing.


---

## Summary

This document describes the user-facing workflows and business processes implemented in the `server/channels/jobs/migrations` module. This module primarily handles automated, background system processes rather than direct end-user interactions.
