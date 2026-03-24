# Interfaces: server/channels/jobs

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/jobs`

---

# Interfaces Documentation: `server/channels/jobs`

## Module Overview
This module acts as the internal backend engine for the Mattermost Job Scheduler subsystem. It does not expose REST or GraphQL endpoints directly. Instead, it provides a set of **Go interfaces and internal APIs** that define the contracts for job execution, scheduling, and lifecycle management.

The module facilitates asynchronous processing by defining how background jobs are created, claimed, executed, and finalized. It integrates with the rest of the system via dependency injection (interfaces) for application-level logic, database persistence, and external service interactions (e.g., file storage, email).

---

## Core Job Lifecycle API (Internal)

The primary integration point for managing jobs is the `JobServer` struct (`jobs.go`). It provides the methods used to transition jobs through their lifecycle.

### Job Creation and Retrieval
*   **`CreateJob(jobType string, data model.StringMap)`**: Creates a new job of the specified type with provided data.
*   **`CreateJobOnce(jobType string, data model.StringMap)`**: Creates a new job ensuring uniqueness to prevent duplicates.
*   **`GetJob(jobID string)`**: Retrieves a job by its ID.

### Job Execution Flow
*   **`ClaimJob(job *model.Job)`**: Atomically transitions a job from `Pending` to `In Progress` status. This utilizes optimistic concurrency control to prevent duplicate execution.
*   **`SetJobProgress(job *model.Job, progress int)`**: Updates the progress percentage (0-100) of a running job.
*   **`UpdateInProgressJobData(job *model.Job, data model.StringMap)`**: Updates the data payload and last activity timestamp for an in-progress job.

### Job Finalization
*   **`SetJobSuccess(job *model.Job)`**: Marks a job as successfully completed.
*   **`SetJobError(job *model.Job, jobError *model.AppError)`**: Marks a job as failed. The error message and stack trace are stored in the job's data map.
*   **`SetJobCanceled(job *model.Job)`**: Marks a job as canceled.
*   **`SetJobWarning(job *model.Job)`**: Marks a job with a warning status.
*   **`SetJobPending(job *model.Job)`**: Resets a job status to Pending.

### Cancellation and Error Handling
*   **`RequestCancellation(jobID string)`**: Requests cancellation of a job. If the job is `Pending`, it is canceled immediately. If `In Progress`, it is marked as `Cancel Requested`.
*   **`CancellationWatcher(ctx context.Context, jobID string, cancelChan chan bool)`**: Polls the database to check if a cancellation has been requested and signals a channel if so.
*   **`HandleJobPanic(job *model.Job)`**: Recovers from panics during job execution, logs the stack trace, sets the job status to error, and re-panics.

### Error Status Codes
The module uses `*model.AppError` for error propagation. The logic explicitly distinguishes between:
*   **404 Not Found**: Returned when a resource (like a job) cannot be found.
*   **500 Internal Server Error**: Returned for general processing failures.

---

## Worker Integration Interfaces

The module defines specific Go interfaces that concrete implementations must satisfy to handle different types of jobs. These interfaces abstract the application logic required to perform the work.

### Batch Report Worker
*   **Interface**: `BatchReportWorkerAppIFace` (`batch_report_worker.go`)
*   **Methods**:
    *   `SaveReportChunk`: Saves a chunk of report data.
    *   `CompileReportChunks`: Compiles chunks into a final report.
    *   `SendReportToUser`: Sends the completed report to the user.
    *   `CleanupReportChunks`: Cleans up temporary files.

### Batch Migration Worker
*   **Interface**: `BatchMigrationWorkerAppIFace` (`batch_migration_worker.go`)
*   **Methods**:
    *   `GetClusterStatus`: Fetches cluster status information to ensure schema synchronization before proceeding.

### Export Process Worker
*   **Interface**: `AppIface` (`export_process/worker.go`)
*   **Dependencies**: Requires `ConfigService`, file writing capabilities, and bulk export functionality.

### Import Process Worker
*   **Interface**: `AppIface` (`import_process/worker.go`)
*   **Dependencies**: Requires `ConfigService`, file storage operations (local or remote), and bulk import services.

### Plugin Worker
*   **Interface**: `AppIface` (`plugins/worker.go`)
*   **Methods**:
    *   `DeleteAllExpiredPluginKeys`: Performs the cleanup of expired keys.

### Content Extraction Worker
*   **Interface**: `AppIface` (`extract_content/worker.go`)
*   **Methods**:
    *   `ExtractContent`: Extracts text content from file info objects.

### User Export Worker
*   **Interface**: `ExportUsersToCSVAppIFace` (`export_users_to_csv/export_users_to_csv.go`)
*   **Methods**:
    *   `GetUsersForReporting`: Fetches user data for the report.

### File Deletion Workers (Export/Import)
*   **Interface**: `AppIface` (`export_delete/worker.go`, `import_delete/worker.go`)
*   **Methods**:
    *   `ListDirectory`: Lists contents of the export/import directory.
    *   `FileModTime`: Checks file modification times.
    *   `RemoveFile`: Removes files from storage.

### Invitation Email Worker
*   **Interface**: `AppIface` (`resend_invitation_email/worker.go`)
*   **Dependencies**: Provides configuration access, user lookup, team membership checks, and invitation logic.

### Recap Worker
*   **Interface**: `AppIface` (`recap/worker.go`)
*   **Methods**:
    *   `ProcessRecapChannel`: Processes a single channel for the recap.
    *   `PublishWebSocketEvent`: Publishes events to notify clients.

---

## Scheduler Integration Interfaces

The module defines contracts for components that determine *when* jobs should run.

### Scheduler Interface
*   **Interface**: `Scheduler` (`schedulers.go`)
*   **Methods**:
    *   `Enabled`: Determines if the scheduler is active based on configuration.
    *   `NextScheduleTime`: Calculates the next execution time.
    *   `ScheduleJob`: Creates the job instance.

### Concrete Schedulers
*   **`PeriodicScheduler`** (`base_schedulers.go`): Runs jobs at fixed intervals with random jitter.
*   **`DailyScheduler`** (`base_schedulers.go`): Runs jobs once per day at a specific time.

---

## WebSocket / Real-Time Communication

The module utilizes WebSocket events to notify clients of specific job progress.

*   **Recap Updates** (`recap/worker.go`):
    *   The `publishRecapUpdate` function broadcasts a WebSocket event indicating that a recap has been updated. This is used to notify the client of progress and completion during the recap generation process.

---

## External Service Integration Points

The module integrates with external systems indirectly through the interfaces listed above and specific worker implementations.

*   **File Storage (S3/Local)**:
    *   The `s3_path_migration` worker (`s3_path_migration/s3_path_migration.go`) interacts with an S3-compatible file backend to decode and migrate file paths.
    *   The `export_process` and `import_process` workers interact with file storage to read/write bulk data files.
*   **Email Sending**:
    *   The `resend_invitation_email` worker invokes application logic to send invitation emails (SMTP/Email Service integration is abstracted behind the `AppIface`).

---

## Registration and Configuration API

The `JobServer` acts as the central registry for job types.

*   **`RegisterJobType(jobName string, worker model.Worker, scheduler Scheduler)`** (`server.go`):
    *   Registers a worker and/or scheduler for a specific job name.
    *   This is the mechanism by which specific job implementations (like "Data Export" or "Plugin Cleanup") are linked to the job engine.


---

## Summary

# Interfaces Documentation: `server/channels/jobs`
