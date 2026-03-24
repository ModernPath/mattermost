# Code Structure: server/channels/jobs

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/jobs`

---

# Code Structure Documentation: `server/channels/jobs`

## Module Overview
This module implements the **Job Scheduler** subsystem for the application. It is a core Go module responsible for the orchestration, execution, and timing of asynchronous background jobs. The architecture is built around a central `JobServer` that manages worker pools and schedulers, utilizing channel-based concurrency, dependency injection, and optimistic locking to handle job lifecycles and state transitions.

## Directory Structure
The module is organized with core engine components at the root and specific job implementations or specialized workers in subdirectories.

*   **Root**: Contains the core orchestration logic (`server.go`, `jobs.go`), base worker/scheduler implementations (`base_workers.go`, `base_schedulers.go`), and registry managers (`workers.go`, `schedulers.go`).
*   **`export_process/`**: Worker logic for bulk data export jobs.
*   **`import_process/`**: Worker logic for bulk data import jobs.
*   **`plugins/`**: Worker for plugin maintenance tasks (e.g., deleting expired keys).
*   **`s3_path_migration/`**: Worker for migrating S3 file paths.
*   **`extract_content/`**: Worker for extracting text content from files.
*   **`export_users_to_csv/`**: Worker for exporting user data to CSV format.
*   **`delete_empty_drafts_migration/`**: Migration worker for cleaning up empty drafts.
*   **`export_delete/`**: Worker for deleting old export files based on retention policies.
*   **`import_delete/`**: Worker for deleting old import files and database records.
*   **`resend_invitation_email/`**: Worker for resending team invitation emails.
*   **`delete_orphan_drafts_migration/`**: Migration worker for orphaned drafts.
*   **`recap/`**: Worker for processing AI-driven channel recaps.
*   **`delete_expired_posts/`**: Worker for deleting expired temporary posts.
*   **`notify_admin/`**: Workers and schedulers for sending admin notifications regarding upgrades and plugins.
*   **`last_accessible_file/`**: Scheduler for last accessible file jobs.

## Core Components

### 1. JobServer (`server.go`, `jobs.go`)
The central orchestrator and facade for the subsystem.
*   **Structure**: The `JobServer` struct holds references to the `Store`, `ConfigService`, `Logger`, `Metrics`, and pointers to `Workers` and `Schedulers` instances.
*   **Responsibilities**:
    *   Lifecycle management (Start/Stop) for workers and schedulers.
    *   Job creation (`CreateJob`, `CreateJobOnce`) and retrieval (`GetJob`).
    *   Job state transitions: `ClaimJob` (Pending -> In Progress), `SetJobSuccess`, `SetJobError`, `SetJobCanceled`, `SetJobProgress`.
    *   Concurrency control: Uses `sync.Mutex` for thread-safe access and optimistic locking for job status updates.
    *   Error handling: `HandleJobPanic` recovers from panics during execution and logs stack traces.
    *   Cancellation: `RequestCancellation` and `CancellationWatcher` (polling mechanism) handle job termination signals.

### 2. Workers Registry (`workers.go`)
Manages the collection of available job workers.
*   **Structure**: The `Workers` struct maintains a map of worker instances and a reference to the `ConfigService`.
*   **Responsibilities**:
    *   Registration of workers via `AddWorker`.
    *   Lifecycle control (`Start`, `Stop`).
    *   Dynamic reconfiguration: Implements an Observer pattern via `handleConfigChange` to start or stop workers based on configuration updates.
*   **Note**: The `Start` and `Stop` methods are explicitly documented as not concurrency-safe.

### 3. Schedulers Registry (`schedulers.go`)
Manages the timing and triggering of recurring jobs.
*   **Structure**: The `Schedulers` struct holds a registry of schedulers and channels for control signals (stop, config change, leader change).
*   **Responsibilities**:
    *   Runs a continuous event loop to check if jobs are due.
    *   Checks cluster leadership status (jobs only run if the node is the leader).
    *   Recalculates run times based on configuration changes or previous job execution.
    *   Registration via `AddScheduler`.

### 4. Watcher (`jobs_watcher.go`)
Bridges the data store and the workers.
*   **Structure**: The `Watcher` struct polls the database at intervals.
*   **Responsibilities**:
    *   Polls the store for jobs with status 'Pending'.
    *   Dispatches jobs to the appropriate worker's channel.
    *   Uses non-blocking dispatch; if a worker's channel is full, the job is skipped for that cycle.
    *   Includes a random startup delay to prevent synchronized polling across cluster nodes.

## Worker Architecture

### Base Implementation (`base_workers.go`)
*   **SimpleWorker**: The fundamental unit of execution.
    *   Uses channels (`jobs`, `stop`, `stopped`) for control flow.
    *   Relies on Dependency Injection: accepts an `execute` callback function and an `isEnabled` callback.
    *   Standard flow: `Run` loop -> `DoJob` -> Claim Job -> Execute Callback -> Update Status.

### Specialized Implementations
*   **BatchWorker (`batch_worker.go`)**:
    *   Designed for long-running, iterative tasks.
    *   Executes a `doBatch` callback repeatedly until it returns `true` (done) or the job is stopped.
    *   Enforces a delay (`timeBetweenBatches`) between iterations.
    *   Resets job to Pending if stopped while in progress.
*   **BatchMigrationWorker (`batch_migration_worker.go`)**:
    *   Extends `BatchWorker` for database migrations.
    *   Adds logic to check cluster synchronization (`checkIsClusterInSync`) before proceeding.
    *   Marks migrations as complete in the system table to prevent re-execution.
*   **BatchReportWorker (`batch_report_worker.go`)**:
    *   Specialized for generating large reports.
    *   Processes data in chunks, saves intermediate files, and compiles them at the end.

## Scheduler Architecture

### Interface (`schedulers.go`)
*   **Scheduler Interface**: Defines the contract `Enabled()`, `NextScheduleTime()`, and `ScheduleJob()`.

### Implementations (`base_schedulers.go`)
*   **PeriodicScheduler**:
    *   Runs jobs at fixed intervals.
    *   Adds random jitter to the interval to prevent "thundering herd" problems.
*   **DailyScheduler**:
    *   Runs jobs once per day at a specific time.
    *   Calculates the next occurrence based on the current time and configured start time.

## Code Patterns & Architectural Decisions

*   **Strategy Pattern**: Used extensively in Schedulers (`Periodic` vs `Daily`) and Workers (via injected `doJob` callbacks).
*   **Factory Pattern**: Construction is handled via functions like `NewJobServer`, `MakeWorker`, `NewPeriodicScheduler`.
*   **Dependency Injection**: Workers and Schedulers receive their dependencies (Store, Logger, App interfaces) via constructors or function arguments, facilitating testing.
*   **Channel-based Communication**: Concurrency between the Watcher, Workers, and Schedulers is managed using Go channels.
*   **Interface Segregation**: Specific workers define their own `AppIface` (e.g., `BatchReportWorkerAppIFace`, `ExportUsersToCSVAppIFace`) containing only the methods they need from the broader application.
*   **Optimistic Locking**: Job status transitions (e.g., Pending to In-Progress) use optimistic updates to handle concurrency without heavy locking.
*   **Panic Recovery**: The `JobServer.HandleJobPanic` ensures that panics in job logic are caught, logged, and result in a job error status rather than crashing the worker.

## Dependencies

### Internal
*   `github.com/mattermost/mattermost/server/public/model`: Core data structures (Job, Config, AppError).
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging interface.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context handling.
*   `github.com/mattermost/mattermost/server/public/shared/configservice`: Configuration management.
*   `github.com/mattermost/mattermost/server/v8/channels/store`: Data persistence layer.
*   `github.com/mattermost/mattermost/server/v8/einterfaces`: Interfaces for external/mocked implementations (e.g., metrics).

### External
*   `github.com/stretchr/testify`: Testing framework (`assert`, `require`, `mock`).
*   `github.com/pkg/errors`: Error wrapping.
*   `github.com/wiggin77/merror`: Error aggregation.

### Runtime
*   `sync`: Mutexes for thread safety.
*   `time`: Time handling and scheduling.
*   `context`: Context management.
*   `crypto/rand`, `math/rand`: Random number generation for jitter.

## Key Relationships

```mermaid
classDiagram
    class JobServer {
        +Store
        +ConfigService
        +Workers
        +Schedulers
        +NewJobServer()
        +RegisterJobType()
        +CreateJob()
        +ClaimJob()
        +SetJobSuccess()
    }

    class Workers {
        +map~string~Worker
        +ConfigService
        +AddWorker()
        +Start()
        +Stop()
    }

    class Schedulers {
        +map~string~Scheduler
        +Start()
        +Stop()
    }

    class Watcher {
        +JobServer
        +PollAndNotify()
    }

    class Worker {
        <<Interface>>
        +Run()
        +Stop()
        +JobChannel()
        +IsEnabled()
        +DoJob()
    }

    class SimpleWorker {
        +doJob func()
        +isEnabled func()
        +Run()
        +DoJob()
    }

    class BatchWorker {
        +doBatch func()
        +DoJob()
    }

    class Scheduler {
        <<Interface>>
        +Enabled()
        +NextScheduleTime()
        +ScheduleJob()
    }

    class PeriodicScheduler {
        +interval
        +NextScheduleTime()
    }

    class DailyScheduler {
        +startTime
        +NextScheduleTime()
    }

    JobServer *-- Workers : manages
    JobServer *-- Schedulers : manages
    JobServer *-- Watcher : creates
    Workers *-- Worker : registry
    Schedulers *-- Scheduler : registry
    Worker <|-- SimpleWorker
    Worker <|-- BatchWorker
    Scheduler <|-- PeriodicScheduler
    Scheduler <|-- DailyScheduler
    Watcher --> Worker : dispatches jobs
```


---

## Summary

# Code Structure Documentation: `server/channels/jobs`
