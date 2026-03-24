# Interfaces: server/channels/jobs/migrations

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/jobs/migrations`

---

# Interfaces Documentation: `server/channels/jobs/migrations`

## Overview
This module provides the internal integration components for executing database migrations within the Mattermost Job Scheduler subsystem. It implements interfaces to coordinate with the internal Job Server, managing the scheduling, execution, and state tracking of asynchronous migration jobs.

The module does not expose external REST APIs, WebSocket endpoints, or public HTTP interfaces. Instead, it operates as a background worker system interacting with internal services (Job Server, Store) via Go interfaces and channels.

## Scheduler Integration
**File:** `scheduler.go`

The module implements a scheduler that adheres to the `jobs.Scheduler` interface. It determines when migration jobs should run and manages their lifecycle.

### Interface: `Scheduler`
The `Scheduler` struct orchestrates the scheduling of migration jobs.

**Constructor:**
*   `MakeScheduler(jobServer jobs.JobServer, store store.Store) *Scheduler`
    *   **Purpose:** Initializes a new Scheduler instance.

**Public Methods:**
*   `Enabled() bool`
    *   **Purpose:** Indicates the scheduler is always active.
*   `NextScheduleTime() *time.Time`
    *   **Purpose:** Returns the next execution time (60 seconds from now) if migrations are pending.
*   `ScheduleJob(req *request.Request) (*model.Job, *model.AppError)`
    *   **Purpose:** Evaluates migration states to determine the next job to run.
    *   **Behavior:**
        *   Checks for "wedged" (stalled) jobs where `LastActivityAt` and `CreateAt` are older than 1 hour.
        *   Ensures migrations execute in the specific order defined by the migration list.
        *   Returns a `*model.Job` object or an `*model.AppError`.

## Worker Integration
**File:** `worker.go`

The module implements a worker that handles the execution of migration jobs.

### Interface: `Worker`
The `Worker` struct manages the lifecycle of migration tasks, utilizing channel-based communication for job distribution.

**Constructor:**
*   `MakeWorker(jobServer jobs.JobServer, store store.Store) *Worker`
    *   **Purpose:** Factory function to initialize a Worker.

**Public Methods:**
*   `Run()`
    *   **Purpose:** Starts the worker's main loop to listen for stop signals or incoming jobs.
*   `Stop()`
    *   **Purpose:** Gracefully stops the worker by closing the stop channel and waiting for a stopped signal.
*   `JobChannel() chan<- model.Job`
    *   **Purpose:** Returns the writeable channel used to send jobs to this worker.
*   `IsEnabled() bool`
    *   **Purpose:** Always returns `true`.
*   `DoJob(job model.Job)`
    *   **Purpose:** Claims a job, sets up a cancellation watcher, and executes the migration logic.
    *   **Behavior:**
        *   Processes jobs in batches with a 100-millisecond wait between batches.
        *   Responds to cancellation signals or stop signals immediately.

## Migration Registry & State Management
**File:** `migrations.go`

This file provides the data layer interface for the scheduler to query migration status and definitions.

**Exported Functions:**
*   `MakeMigrationsList() []string`
    *   **Purpose:** Returns a list of string keys identifying all available migrations.
*   `GetMigrationState(req *request.Request, key string) (string, *model.Job, *model.AppError)`
    *   **Purpose:** Determines the current state of a specific migration.
    *   **Returns:**
        *   `string`: The state (e.g., "unscheduled", "completed", "in_progress").
        *   `*model.Job`: The associated job record if one exists.
        *   `*model.AppError`: Database error if one occurs.
    *   **Logic:**
        *   Checks the `System` table for a completion entry.
        *   Queries job history for status "pending" or "in_progress".

## Data Exchange Formats
**File:** `advanced_permissions_phase_2.go`

The module utilizes JSON serialization to persist migration progress state within job data.

**Struct: `AdvancedPermissionsPhase2Progress`**
*   **Purpose:** Holds state for incremental migration processing.
*   **Fields:** `CurrentTable`, `LastTeamID`, `LastChannelID`, `LastUserID`.
*   **Methods:**
    *   `ToJSON() string`: Serializes the struct to a JSON string.
    *   `AdvancedPermissionsPhase2ProgressFromJSON(io.Reader) *AdvancedPermissionsPhase2Progress`: Deserializes JSON into the struct.
    *   `IsValid() bool`: Validates that the table name is supported and IDs are valid Mattermost IDs.

## Dependencies and Integration Points
The module integrates with the following internal subsystems and libraries:

*   **Job Server:** (`github.com/mattermost/mattermost/server/v8/channels/jobs`)
    *   Used for creating jobs, updating job status (success/error/canceled), and checking for cancellation.
*   **Store:** (`github.com/mattermost/mattermost/server/v8/channels/store`)
    *   Used for all database interactions, including querying system tables, updating migration data, and managing job records.
*   **Model:** (`github.com/mattermost/mattermost/server/public/model`)
    *   Provides core data structures such as `model.Job` and `model.AppError`.
*   **Logging:** (`github.com/mattermost/mattermost/server/public/shared/mlog`)
    *   Used for logging errors and operational status.


---

## Summary

# Interfaces Documentation: `server/channels/jobs/migrations`
