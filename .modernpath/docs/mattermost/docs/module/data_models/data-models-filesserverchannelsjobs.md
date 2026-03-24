# Data Models: server/channels/jobs

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/jobs`

---

# Data Models Documentation: `server/channels/jobs`

## Overview
The `jobs` module acts as the orchestration layer for asynchronous background tasks within the Mattermost server. While it does not define the underlying database schemas directly (which reside in the `model` package), it defines the **in-memory data structures** responsible for managing the lifecycle, execution, and persistence of `Job` entities.

The module's data model centers around the `JobServer` struct, which coordinates between the persistent data store (via the `Store` interface), worker pools (`Workers`), and scheduling engines (`Schedulers`). It enforces strict state transitions for jobs and utilizes the `Job.Data` map to persist metadata required for resumable batch operations.

## Core Data Structures

### 1. JobServer
**Path:** `server/channels/jobs/server.go`, `jobs.go`

The central orchestrator for the job subsystem. It manages the interaction between the database store and the execution workers.

*   **Type:** `struct`
*   **Attributes:**
    *   `ConfigService`: Provides access to system configuration.
    *   `Store`: Interface for database persistence operations (creating, claiming, updating jobs).
    *   `metrics`: Metrics interface for monitoring active jobs.
    *   `logger`: Logging instance.
    *   `mutex`: Ensures thread-safe access to shared state.
    *   `Workers`: Pointer to the `Workers` struct managing the worker pool.
    *   `Schedulers`: Pointer to the `Schedulers` struct managing scheduled tasks.
*   **Role:** Acts as the primary controller, handling job creation (`CreateJob`), state transitions (`ClaimJob`, `SetJobSuccess`, `SetJobError`), and cancellation requests.

### 2. Workers
**Path:** `server/channels/jobs/workers.go`

A registry container that manages the lifecycle of various job worker implementations.

*   **Type:** `struct`
*   **Attributes:**
    *   `workers`: A map storing registered worker instances, keyed by name.
    *   `configService`: Reference to configuration service.
    *   `watcher`: Instance of the `Watcher` struct for polling pending jobs.
    *   `running`: Boolean flag indicating if workers are active.
    *   `listenerId`: ID for the configuration change listener.
*   **Role:** Maintains the collection of active workers and dynamically enables/disables them based on configuration changes.

### 3. Schedulers
**Path:** `server/channels/jobs/schedulers.go`

Manages the timing and execution of recurring background jobs.

*   **Type:** `struct`
*   **Attributes:**
    *   `schedulers`: Map of registered scheduler implementations.
    *   `jobServer`: Reference to the parent `JobServer`.
    *   `stopCh`, `configChangeCh`, `leaderChangeCh`: Channels for control signals.
    *   `nextRunTimes`: Map tracking the next execution time for each scheduler.
    *   `isLeader`: Boolean indicating if the current node is the cluster leader.
*   **Role:** Calculates run times and triggers job creation only when the node is the cluster leader and the scheduler is enabled.

### 4. SimpleWorker
**Path:** `server/channels/jobs/base_workers.go`

The fundamental unit of execution for one-off background jobs.

*   **Type:** `struct`
*   **Attributes:**
    *   `jobServer`: Reference to the `JobServer`.
    *   `jobs`: Channel receiving jobs to process.
    *   `stopCh`, `stoppedCh`: Channels for graceful shutdown.
    *   `doJob`: Function containing the specific execution logic.
    *   `isEnabled`: Function checking configuration status.
*   **Role:** Executes jobs asynchronously, handling the "Claim -> Execute -> Update Status" workflow.

### 5. BatchWorker
**Path:** `server/channels/jobs/batch_worker.go`

A specialized worker for long-running jobs that process data in chunks.

*   **Type:** `struct`
*   **Attributes:**
    *   `jobServer`, `logger`, `store`: Dependencies.
    *   `stateMut`: Mutex protecting state during batch processing.
    *   `jobs`: Channel for incoming jobs.
    *   `timeBetweenBatches`: Duration to wait between processing chunks.
    *   `doBatch`: Callback function executing a single batch iteration.
*   **Role:** Manages the loop for batch processing, handling delays and progress updates within `Job.Data`.

### 6. Watcher
**Path:** `server/channels/jobs/jobs_watcher.go`

A background poller that bridges the database and the workers.

*   **Type:** `struct`
*   **Attributes:**
    *   `jobServer`: Reference to the server.
    *   `workers`: Reference to the worker registry.
    *   `pollInterval`: Time duration between polls.
    *   `stopCh`: Channel for shutdown signals.
*   **Role:** Queries the `Store` for jobs with status `Pending` and dispatches them to the appropriate worker's channel.

## Job Entity & Persistence

The module relies on the `model.Job` entity (imported from `github.com/mattermost/mattermost/server/public/model`) for persistence.

### Job State Machine
The module enforces specific transitions for the `Job.Status` field:
1.  **Pending:** Initial state. The `Watcher` picks up jobs in this state.
2.  **In Progress:** Set when a worker successfully claims a job (`ClaimJob`).
3.  **Success:** Set upon successful completion.
4.  **Error:** Set if execution fails. Error details are stored in `Job.Data`.
5.  **Canceled:** Set if a cancellation request is processed.
6.  **Cancel Requested:** Set when a user requests cancellation of an in-progress job.

### Job Data (`Job.Data`) Patterns
Workers utilize the `Job.Data` map (typically `model.StringMap`) to store state and metadata for resumable operations.

*   **General Error Handling:** When a job fails, the error message and stack trace are stored in `Job.Data`.
*   **Batch Migration (Drafts):**
    *   Uses compound keys `createAt` (timestamp) and `userID` (string) to track progress.
    *   Completion is signaled when `createAt` is 0 and `userID` is empty.
*   **Export Users to CSV:**
    *   Uses `UserReportOptions` encoded in metadata to handle pagination (last column value, last user ID).
*   **S3 Path Migration:**
    *   Stores `fileId` and `startTime` to resume processing from a specific point.
*   **Batch Report Worker:**
    *   Tracks `file_count` to manage intermediate report chunks.

## Worker-Specific Interfaces & Data Contracts

Several workers define specific interfaces (`AppIface`) to abstract data retrieval and persistence logic.

### BatchReportWorkerAppIFace
**Path:** `server/channels/jobs/batch_report_worker.go`
*   **Methods:**
    *   `SaveReportChunk`: Persists intermediate data.
    *   `CompileReportChunks`: Aggregates chunks into the final report.
    *   `SendReportToUser`: Delivers the result.
    *   `CleanupReportChunks`: Removes temporary files.

### ExportUsersToCSVAppIFace
**Path:** `server/channels/jobs/export_users_to_csv/export_users_to_csv.go`
*   **Methods:**
    *   `GetUsersForReporting`: Fetches user data based on `UserReportOptions` (filters for active/inactive, pagination).

### BatchMigrationWorkerAppIFace
**Path:** `server/channels/jobs/batch_migration_worker.go`
*   **Methods:**
    *   `GetClusterStatus`: Retrieves `[]*model.ClusterInfo` to verify schema synchronization across nodes.

## Relationships & Dependencies

```mermaid
classDiagram
    class JobServer {
        +Store
        +ConfigService
        +Workers
        +Schedulers
    }

    class Workers {
        +map~string,Worker~ workers
        +Watcher
    }

    class Schedulers {
        +map~string,Scheduler~ schedulers
        +map~string,Time~ nextRunTimes
    }

    class Watcher {
        +JobServer
        +Workers
    }

    class SimpleWorker {
        +chan Job jobs
        +JobServer
    }

    class BatchWorker {
        +chan Job jobs
        +Store
        +doBatch()
    }

    class Store {
        <<Interface>>
        +CreateJob()
        +ClaimJob()
        +UpdateJob()
    }

    class Job {
        <<External Entity>>
        +Id
        +Type
        +Status
        +Data
    }

    JobServer --> Workers
    JobServer --> Schedulers
    JobServer --> Store : uses
    Workers --> Watcher : contains
    Workers --> SimpleWorker : manages
    Workers --> BatchWorker : manages
    Watcher --> Store : polls for Pending Jobs
    Watcher --> SimpleWorker : dispatches jobs
    SimpleWorker --> JobServer : updates status
    BatchWorker --> Store : updates progress
    BatchWorker --> JobServer : updates status
```

## Data Validation & Constraints

*   **Optimistic Locking:** Job status updates (e.g., Pending to In Progress) are performed optimistically to prevent race conditions during concurrent claims.
*   **Cluster Leadership:** Schedulers check `isLeader` before creating jobs, ensuring scheduled tasks only run on one node in a cluster.
*   **Configuration Enablement:** Workers check `isEnabled()` (often derived from `ConfigService`) before processing jobs.
*   **Data Integrity:**
    *   **Import Process:** Validates ZIP structure and checks for path traversal attacks (`..` in filenames).
    *   **Migration Workers:** Check cluster synchronization status (`GetClusterStatus`) before proceeding to prevent schema divergence.


---

## Summary

# Data Models Documentation: `server/channels/jobs`
