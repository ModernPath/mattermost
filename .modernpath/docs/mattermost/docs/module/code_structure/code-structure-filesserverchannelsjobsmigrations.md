# Code Structure: server/channels/jobs/migrations

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/jobs/migrations`

---

# Code Structure Documentation: `server/channels/jobs/migrations`

## Overview
This module implements a job-based database migration system within the Job Scheduler subsystem. The architecture follows a separation of concerns pattern, dividing responsibilities into **scheduling** (orchestration), **execution** (worker logic), **state management** (registry), and **specific migration implementations**.

The module is written entirely in **Go** and utilizes a worker pool pattern with channel-based communication to handle asynchronous job execution.

## Directory Structure
The module consists of 7 files organized into core logic and test infrastructure:

```
server/channels/jobs/migrations/
├── scheduler.go                           # Scheduling logic and job orchestration
├── worker.go                              # Worker lifecycle and job execution
├── migrations.go                          # Migration registry and state checking
├── advanced_permissions_phase_2.go        # Specific migration implementation
├── main_test.go                           # Test suite entry point
├── helper_test.go                         # Test utilities and setup
└── migrations_test.go                     # Unit tests for state logic
```

## Key Components

### 1. `Scheduler` (scheduler.go)
*   **Type:** Struct
*   **Responsibility:** Orchestrates the scheduling of migration jobs. It adheres to the `jobs.Scheduler` interface.
*   **Key Functions:**
    *   `MakeScheduler`: Constructor initializing the scheduler with a job server and store.
    *   `ScheduleJob`: Evaluates migration states to determine the next job to run, handling "wedged" (stuck) job detection and job creation.
    *   `NextScheduleTime`: Returns the next execution time (60-second intervals).
    *   `createJob`: Helper to create new job records.

### 2. `Worker` (worker.go)
*   **Type:** Struct
*   **Responsibility:** Executes migration jobs asynchronously. It manages the job lifecycle, including claiming, running, canceling, and status updates.
*   **Key Functions:**
    *   `MakeWorker`: Factory function to initialize a new Worker.
    *   `Run`: Starts the main loop listening for stop signals or jobs.
    *   `DoJob`: Claims a job, sets up cancellation watchers, and executes migration logic in batches.
    *   `runMigration`: Dispatches specific migration logic based on the migration key.
    *   `setJobSuccess`, `setJobError`, `setJobCanceled`: Private methods for updating job status.

### 3. `AdvancedPermissionsPhase2Progress` (advanced_permissions_phase_2.go)
*   **Type:** Struct
*   **Responsibility:** Holds state for the specific "Advanced Permissions Phase 2" migration, allowing the job to resume incrementally.
*   **Key Functions:**
    *   `ToJSON` / `FromJSON`: Serialization for storage in job data.
    *   `IsValid`: Validates the state fields.
    *   `runAdvancedPermissionsPhase2Migration`: Executes the batch processing logic for this specific migration.

### 4. Registry & State (migrations.go)
*   **Responsibility:** Provides a central source of truth for migration definitions and status.
*   **Key Functions:**
    *   `MakeMigrationsList`: Returns a list of keys identifying all available migrations.
    *   `GetMigrationState`: Determines the current state (`completed`, `in_progress`, `unscheduled`) by querying the store.

## Code Organization & Patterns

### Architectural Patterns
*   **Scheduler Pattern:** `scheduler.go` implements a polling mechanism (60-second intervals) to check for unscheduled or wedged jobs.
*   **Worker Pool:** `worker.go` utilizes channels (`chan<- model.Job`) to receive work and atomic operations for safe concurrency control.
*   **State Machine:** The scheduler and worker rely on state transitions (`unscheduled` -> `in_progress` -> `completed` or `error`) to manage job flow.
*   **Batch Processing:** Migrations (e.g., in `advanced_permissions_phase_2.go`) process data in batches, persisting progress (`LastTeamID`, `LastChannelID`) to allow resumption.

### Layering
1.  **Orchestration Layer:** `scheduler.go` decides *when* to run jobs.
2.  **Execution Layer:** `worker.go` decides *how* to run jobs and manages the runtime lifecycle.
3.  **Implementation Layer:** `advanced_permissions_phase_2.go` contains the specific data transformation logic.
4.  **Data/State Layer:** `migrations.go` provides the interface to check persistence status.

### Error Handling
*   The codebase consistently returns `*model.AppError` for custom error handling.
*   Errors are wrapped with context and logged using `mlog`.
*   Test files use `github.com/stretchr/testify` for assertions (`assert.NoError`, `require.NoError`).

## Dependency Graph

### Internal Dependencies
The module relies on several internal Mattermost packages:
*   `github.com/mattermost/mattermost/server/public/model`: Core data structures (e.g., `Job`, `AppError`).
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging utilities.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context handling.
*   `github.com/mattermost/mattermost/server/v8/channels/jobs`: Job server interfaces and definitions.
*   `github.com/mattermost/mattermost/server/v8/channels/store`: Data persistence layer.
*   `github.com/mattermost/mattermost/server/v8/channels/testlib`: Test infrastructure (used in `main_test.go`).

### External Dependencies
*   **Testing:** `github.com/stretchr/testify/assert`, `github.com/stretchr/testify/require`.
*   **Runtime:** `encoding/json`, `io`, `net/http`, `strings`, `time`, `context`, `sync/atomic`, `testing`.

## Entry Points

### Runtime Entry Points
*   **`MakeScheduler`** (`scheduler.go`): Instantiates the scheduler for registration with the job system.
*   **`MakeWorker`** (`worker.go`): Instantiates the worker for registration with the job system.

### Test Entry Points
*   **`TestMain`** (`main_test.go`): Initializes the test environment using `testlib.MainHelper`.
*   **`TestGetMigrationState`** (`migrations_test.go`): Primary unit test for state logic.

## Component Relationships

```mermaid
graph TD
    subgraph "Core Logic"
        Scheduler[scheduler.go]
        Worker[worker.go]
        Registry[migrations.go]
        Impl[advanced_permissions_phase_2.go]
    end

    subgraph "Test Infrastructure"
        TestMain[main_test.go]
        Helpers[helper_test.go]
        UnitTests[migrations_test.go]
    end

    %% Scheduler Relationships
    Scheduler -->|Uses| Registry
    Scheduler -->|Creates Jobs via| Store[server/v8/channels/store]

    %% Worker Relationships
    Worker -->|Dispatches to| Impl
    Worker -->|Checks State via| Registry
    Worker -->|Updates Jobs via| Store

    %% Test Relationships
    TestMain -->|Initializes| Helpers
    UnitTests -->|Uses| Helpers
    UnitTests -->|Tests| Registry

    style Scheduler fill:#f9f,stroke:#333,stroke-width:2px
    style Worker fill:#f9f,stroke:#333,stroke-width:2px
    style Registry fill:#bbf,stroke:#333,stroke-width:2px
    style Impl fill:#bfb,stroke:#333,stroke-width:2px
```


---

## Summary

# Code Structure Documentation: `server/channels/jobs/migrations`
