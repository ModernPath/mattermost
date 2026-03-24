# Use Cases: server/channels/jobs

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/jobs`

---

# Use Cases Documentation: Job Scheduler (`server/channels/jobs`)

## Overview
The Job Scheduler module is a core subsystem responsible for managing asynchronous background tasks within the application. It provides the infrastructure to create, schedule, execute, and monitor jobs that perform heavy or time-consuming operations, such as data exports, imports, system maintenance, and migrations.

The module abstracts the complexity of job execution from the user, handling concurrency, state transitions (Pending, In Progress, Success, Error), and cluster-aware scheduling (ensuring jobs only run on leader nodes).

## User Roles and Personas
*   **System Administrator**: Configures job settings (e.g., retention days, email invitations), triggers bulk operations (imports/exports), and relies on automated maintenance jobs (cleanup, migrations).
*   **End User**: Initiates requests for data exports or AI recaps, receives invitation emails, and benefits from background processing of imports.
*   **System (Automated)**: Acts as the primary persona for scheduled maintenance tasks, periodic cleanups, and migration jobs.

*Note: Explicit role-based access control (RBAC) checks are not determined from the available code in this module. The module focuses on execution logic rather than authorization.*

## Key User Journeys and Workflows

### 1. Job Lifecycle Management
This workflow describes the generic lifecycle of any background job handled by the system, from creation to completion.

**Workflow Steps:**
1.  **Job Creation**: A job is created via `JobServer.CreateJob` with a specific type and associated data.
2.  **Scheduling/Dispatch**:
    *   If triggered by a scheduler, the `Schedulers` loop checks if the node is the cluster leader and if the job is due.
    *   The `Watcher` polls the database for jobs with status `Pending`.
3.  **Execution**: A registered `Worker` claims the job (transitioning it to `In Progress`) via `JobServer.ClaimJob`.
4.  **Processing**: The worker executes the specific logic (e.g., exporting data, deleting files).
5.  **Completion**: The worker updates the job status to `Success` or `Error` via `JobServer.SetJobSuccess` or `JobServer.SetJobError`.

**Business Rules:**
*   Jobs are only scheduled if the current node is the cluster leader.
*   Job status transitions from `Pending` to `In Progress` must happen atomically to prevent concurrent execution.
*   If a worker is stopped while a job is in progress, the job status is reset to `Pending` to allow re-queueing.

### 2. Bulk Data Export
Users can export bulk data (e.g., attachments, channels, user lists) which is processed asynchronously to avoid timeouts.

**Workflow Steps:**
1.  **Initiation**: A job is created with export options (e.g., `include_attachments`, `include_archived_channels`).
2.  **Processing**:
    *   The worker constructs a filename (e.g., `jobId_export.zip`).
    *   Data is fetched and written to a pipe in a streaming fashion.
    *   For **User CSV Exports**, data is fetched in batches of 100 users, sorted by username, with a 1-second delay between batches to manage load.
3.  **Completion**: The final ZIP file is saved to the configured `ExportSettings.Directory`.

**Business Rules:**
*   Export output directory is configured via `Config().ExportSettings.Directory`.
*   For CSV exports, pagination state is tracked using the last username and user ID to resume or split execution.
*   Progress is explicitly set to 0 during processing for some report types (specific progress tracking not yet implemented).

### 3. Bulk Data Import
Users can import data from uploaded ZIP files. The system validates and processes these files in the background.

**Workflow Steps:**
1.  **Initiation**: A job is created referencing an `import_file` in the job data.
2.  **Validation & Retrieval**:
    *   The worker retrieves the file from local or remote storage.
    *   It validates the ZIP structure and explicitly checks for "zip slip" attacks (rejecting paths containing `..`).
3.  **Execution**: The worker invokes the bulk import service to process the JSONL data.
4.  **Cleanup**:
    *   The import file is removed from storage after processing.
    *   **Exception**: Files are *not* removed if the job is running in `local_mode`.

**Business Rules:**
*   The number of import workers defaults to the number of available CPUs unless specified otherwise.
*   Incomplete uploads are detected and their database sessions are deleted.

### 4. Automated Data Cleanup & Retention
The system automatically removes outdated data based on retention policies to free up resources.

**Workflow Steps:**
1.  **Trigger**: The job runs periodically (e.g., daily).
2.  **Scanning**:
    *   **Export Deletion**: Scans the export directory for files ending with `_export.zip`.
    *   **Import Deletion**: Scans the import directory for files and checks database records.
    *   **Expired Posts**: Fetches posts that have exceeded their expiration time.
3.  **Evaluation**: Checks if the file modification time + retention period is before the current time.
4.  **Deletion**:
    *   Files are removed from storage.
    *   Database records (e.g., `FileInfo`, `UploadSession`) are permanently deleted.
    *   **Expired Posts**: Post data is permanently deleted, but a "stub" is retained.

**Business Rules:**
*   Export/Import deletion jobs are only enabled if the respective `Directory` config is not empty and `RetentionDays > 0`.
*   Expired post deletion is only enabled if the `EnableBurnOnRead` service setting is active.
*   Expired posts are deleted in batches of 100 with a 100ms wait between batches.

### 5. Resending Invitation Emails
If a user does not accept an invitation within a specific timeframe, the system automatically resends the email.

**Workflow Steps:**
1.  **Scheduling**: A job is scheduled when a user is invited.
2.  **Eligibility Check**: When the job runs, the worker checks if the elapsed time since scheduling exceeds the configured duration (default 48 hours).
3.  **Filtering**: The worker checks if the user already exists and has already joined the team. If so, they are removed from the recipient list.
4.  **Execution**: New invitation emails are sent to remaining recipients.
5.  **Cleanup**: Job data is permanently deleted from the system store.

**Business Rules:**
*   The worker is enabled only if the `EnableEmailInvitations` configuration setting is true.
*   The default duration is 48 hours (172800000 milliseconds).

### 6. AI Recap Generation
Users can request AI-generated summaries (Recaps) of channel activity.

**Workflow Steps:**
1.  **Initiation**: A recap job is created for a list of channels.
2.  **Processing**:
    *   The worker iterates through the channel IDs.
    *   For each channel, it invokes the application interface to process the recap.
    *   Progress is reported as a percentage based on the current channel index.
3.  **Aggregation**: Message counts from successfully processed channels are summed.
4.  **Notification**: A WebSocket event is published to notify the client of updates.

**Business Rules:**
*   The job is successful if at least one channel processes successfully, even if others fail.
*   The job fails only if all channels in the list fail to process.
*   The recap status is updated to 'Processing' at the start.

## Business Process Flows

### Sequence: Processing a Batch Migration (e.g., Database Schema Update)

```mermaid
sequenceDiagram
    participant Scheduler as BatchMigrationWorker
    participant App as App Interface
    participant DB as Database Store
    participant JobServer as JobServer

    Scheduler->>App: Check Cluster Status
    App-->>Scheduler: Cluster Info

    alt Cluster Out of Sync
        Scheduler->>JobServer: Set Job Error
        Scheduler->>JobServer: Reset Job to Pending
    else Cluster In Sync
        loop For each batch
            Scheduler->>DB: Fetch Batch
            DB-->>Scheduler: Records
            Scheduler->>DB: Process/Update Records
            Scheduler->>JobServer: Update Progress
        end
        Scheduler->>DB: Mark Migration Complete
        Scheduler->>JobServer: Set Job Success
    end
```

### Sequence: Handling File Content Extraction

```mermaid
sequenceDiagram
    participant Worker as ExtractContentWorker
    participant Store as Store
    participant JobServer as JobServer

    Worker->>Store: Get Files (Batch 1000)
    Store-->>Worker: File List

    loop For each file
        Worker->>Worker: Check Extension (Ignore binary)
        alt File is Text
            Worker->>Worker: Extract Content
            Worker->>Store: Update File Metadata
        end
    end
    
    Worker->>JobServer: Update Job Data (Stats)
    Worker->>JobServer: Set Job Success
```

## Feature Descriptions (User Perspective)

*   **Asynchronous Job Processing**: Long-running tasks (exports, imports) do not block the user interface. Users initiate a request and the system processes it in the background.
*   **Data Retention Management**: Automatic cleanup of old export files, import files, and expired posts based on configurable retention days.
*   **Resilient Imports**: The import process validates file structures (e.g., preventing zip slip attacks) and handles cleanup of temporary files automatically.
*   **Smart Invitation Resending**: The system automatically attempts to re-engage users who have not accepted team invitations after a set period (default 48h), filtering out those who have already joined.
*   **Incremental Reporting**: Large reports (like User CSV exports) are generated in batches with delays to prevent system overload, allowing for pagination and resumption.

## Edge Cases and Error Handling

*   **Cluster Synchronization**: Migrations (BatchMigrationWorker) explicitly check if all cluster nodes have the same schema version. If the cluster goes out of sync during a migration, the job is reset to `Pending` to ensure a complete migration.
*   **Partial Failures in Recaps**: If generating a recap for multiple channels, the job succeeds if *at least one* channel succeeds, rather than failing the entire job due to a single channel error.
*   **File Deletion Errors**: During cleanup jobs (export/import delete), errors deleting individual files are logged and aggregated, but the job continues to process remaining files rather than failing immediately.
*   **Panic Recovery**: Workers implement panic recovery mechanisms. If a job panics during execution, the stack trace is logged, the job is marked as errored, and the worker continues running to prevent system crashes.
*   **Worker Channel Saturation**: The `Watcher` dispatches jobs to worker channels non-blocking. If a worker's channel is full, the dispatch is skipped for that cycle to prevent deadlocks, and the job will be picked up in the next poll.

## Permission and Access Control Scenarios
*   **Configuration-Based Enablement**: Most workers (e.g., `ResendInvitationEmailWorker`, `DeleteExpiredPosts`) check specific configuration settings (e.g., `EnableEmailInvitations`, `EnableBurnOnRead`) to determine if they are enabled. This acts as a system-level permission switch.
*   **Cluster Leadership**: The `Schedulers` subsystem enforces that jobs are only scheduled if the current node is the cluster leader, preventing duplicate job execution in high-availability clusters.
*   **Environment Checks**: Specific workers like `S3PathMigrationWorker` check for the presence of environment variables (e.g., `MM_CLOUD_FILESTORE_BIFROST`) before enabling execution.

## Common Usage Patterns
*   **Factory Pattern**: Workers are consistently created using `MakeWorker` factory functions (e.g., `MakeBatchReportWorker`, `MakeWorker` in plugins), which inject dependencies like the `JobServer` and `AppIface`.
*   **Batch Processing with Delays**: Long-running operations consistently use a pattern of fetching data in batches (e.g., 100, 1000 records) and sleeping for a configured duration (e.g., 1 second) between batches to manage database and CPU load.
*   **Optimistic Concurrency**: Job claiming relies on optimistic locking in the store to transition jobs from `Pending` to `In Progress` safely across multiple workers.
*   **Metadata Tracking**: Jobs frequently use a `StringMap` data field to track opaque state (e.g., pagination tokens, batch numbers, file counts) to allow jobs to resume or track progress across multiple executions.


---

## Summary

# Use Cases Documentation: Job Scheduler (`server/channels/jobs`)
