# Interfaces: server/einterfaces/jobs

**Tier:** module
**Angle:** interfaces
**Target:** `server/einterfaces/jobs`

---

# Interfaces Documentation: `server/einterfaces/jobs`

## Overview
The module `server/einterfaces/jobs` provides a collection of Go interface definitions that serve as the integration contracts for the Job Scheduler subsystem. These interfaces define the protocols for creating and managing asynchronous background jobs.

The module primarily utilizes the **Factory Pattern** and **Dependency Injection** to decouple the core job scheduling logic from specific job implementations (e.g., LDAP synchronization, Elasticsearch indexing, Data Retention). This allows the system to integrate with enterprise-specific or pluggable job components without hard dependencies on concrete implementations.

**Note:** This module defines internal integration interfaces. It does not contain REST API endpoints, HTTP handlers, or external network protocols.

## Integration Contracts (Job Factories)
The following interfaces define the contracts for instantiating workers and schedulers for specific job types. All interfaces rely on `github.com/mattermost/mattermost/server/public/model` for the `model.Worker` type and a local `Scheduler` type.

### Message Export
*   **Interface:** `MessageExportJobInterface`
*   **File:** `message_export.go`
*   **Purpose:** Defines the contract for creating components required for message export tasks.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Creates and returns a worker instance for processing message export jobs.
    *   `MakeScheduler() Scheduler`: Creates and returns a scheduler instance for managing message export job execution.

### LDAP Synchronization
*   **Interface:** `LdapSyncInterface`
*   **File:** `ldap_sync.go`
*   **Purpose:** Defines the factory contract for LDAP synchronization job components.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to create a worker instance for LDAP synchronization tasks.
    *   `MakeScheduler() Scheduler`: Factory method to create a scheduler instance for managing LDAP synchronization jobs.

### Access Control Synchronization
*   **Interface:** `AccessControlSyncJobInterface`
*   **File:** `access_control.go`
*   **Purpose:** Defines the factory contract for access control synchronization job components.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to create a worker instance for access control synchronization tasks.
    *   `MakeScheduler() Scheduler`: Factory method to create a scheduler instance for managing access control synchronization jobs.

### Elasticsearch Integration
The module separates concerns for Elasticsearch jobs into two distinct interfaces.

*   **Interface:** `ElasticsearchIndexerInterface`
*   **File:** `elasticsearch.go`
*   **Purpose:** Defines the contract for Elasticsearch data indexing.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to create a worker instance for Elasticsearch indexing tasks.

*   **Interface:** `ElasticsearchAggregatorInterface`
*   **File:** `elasticsearch.go`
*   **Purpose:** Defines the contract for Elasticsearch data aggregation.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to create a worker instance for Elasticsearch aggregation tasks.
    *   `MakeScheduler() Scheduler`: Factory method to create a scheduler instance for managing Elasticsearch aggregation jobs.

### Cloud Jobs
*   **Interface:** `CloudJobInterface`
*   **File:** `cloud_interface.go`
*   **Purpose:** Defines the contract for creating cloud-related job components.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to instantiate a worker configured for cloud tasks.
    *   `MakeScheduler() Scheduler`: Factory method to instantiate a scheduler for managing cloud job execution.

### Data Retention
*   **Interface:** `DataRetentionJobInterface`
*   **File:** `data_retention.go`
*   **Purpose:** Defines the contract for creating data retention job components.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to instantiate a worker configured for data retention tasks.
    *   `MakeScheduler() Scheduler`: Factory method to instantiate a scheduler for managing data retention job execution.

### Generic Indexer
*   **Interface:** `IndexerJobInterface`
*   **File:** `indexer_interface.go`
*   **Purpose:** Defines the abstraction contract for generic indexer job workers.
*   **Methods:**
    *   `MakeWorker() model.Worker`: Factory method to instantiate a worker configured for indexing tasks.

## Scheduler Protocol
The `Scheduler` interface defines the core integration protocol for the job scheduling mechanism itself, dictating how jobs are managed and executed.

*   **Interface:** `Scheduler`
*   **File:** `scheduler.go`
*   **Purpose:** Establishes the contract for scheduling asynchronous background jobs, enabling different scheduling strategies to be plugged into the system.
*   **Methods:**
    *   `Enabled() bool`: Determines if the scheduler is active based on the provided configuration.
    *   `NextScheduleTime(*time.Time) *time.Time`: Calculates the timestamp for the next job execution based on current time, configuration, and job status.
    *   `ScheduleJob() (*model.Job, *model.AppError)`: Executes the logic to schedule a job.

## Error Handling
Error handling is explicitly defined within the `Scheduler` interface contract:

*   **Scheduler Interface:** The `ScheduleJob` method returns `(*model.Job, *model.AppError)`. This allows implementations to signal failure or success to the caller using the standard application error type.
*   **Other Interfaces:** Error handling is not determinable from the provided code for the factory interfaces (`MakeWorker`, `MakeScheduler`), as they only define type signatures without implementation logic.

## Dependencies
The integration contracts defined in this module depend on the following internal and external libraries:

*   **Internal:**
    *   `github.com/mattermost/mattermost/server/public/model`: Provides core types such as `model.Worker`, `model.Job`, and `model.AppError`.
    *   `github.com/mattermost/mattermost/server/public/shared/request`: Used by the `Scheduler` interface for request context.
*   **Runtime:**
    *   `time`: Used by the `Scheduler` interface for time calculations (`NextScheduleTime`).


---

## Summary

# Interfaces Documentation: `server/einterfaces/jobs`
