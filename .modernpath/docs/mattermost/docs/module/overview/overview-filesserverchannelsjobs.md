# Overview: server/channels/jobs

**Tier:** module
**Angle:** overview
**Target:** `server/channels/jobs`

---

# Module Overview: Job Scheduler

## Executive Summary
The Job Scheduler module is a core subsystem responsible for managing asynchronous background tasks within the application. It solves the problem of executing long-running, resource-intensive, or time-sensitive operations—such as data migrations, bulk imports/exports, and system maintenance—without blocking the main application flow.

The system provides value by ensuring these tasks are executed reliably and safely. It coordinates job execution across a clustered environment, ensuring that scheduled tasks only run on the leader node to prevent duplication. It handles the full lifecycle of a job, from creation and scheduling to execution, progress tracking, and error handling, allowing the system to maintain data consistency and operational health during background processing.

## Business Purpose and Goals
The specific business goals are not explicitly documented in the codebase (e.g., in a README or mission statement). However, based on the implemented job types, the module serves the following functional purposes:

*   **Data Lifecycle Management:** Automating the cleanup of expired data (posts, files, drafts) based on retention policies.
*   **Data Portability:** Enabling bulk import and export of user data and channel content for backup and migration purposes.
*   **System Maintenance:** Facilitating database schema migrations and storage path updates to keep the system up-to-date.
*   **User Engagement:** Automating communication workflows, such as resending invitation emails to pending users and generating AI-driven recaps of channel activity.
*   **System Monitoring:** Providing administrative notifications regarding system upgrades, plugin installations, and trial statuses.

## Key Capabilities and Features

### Infrastructure & Orchestration
*   **Asynchronous Job Execution:** Manages the complete lifecycle of background jobs (Pending, In Progress, Success, Error, Canceled) via a central `JobServer`.
*   **Cluster-Aware Scheduling:** Ensures scheduled jobs only trigger on the cluster leader, preventing duplicate execution in multi-node deployments.
*   **Dynamic Configuration:** Reacts to configuration changes in real-time, enabling or disabling specific workers and schedulers without requiring a restart.
*   **Resilience & Recovery:** Includes panic recovery mechanisms to catch crashes during job execution and logs errors without bringing down the system. It uses optimistic locking to handle concurrent job updates safely.

### Data Processing & Management
*   **Bulk Data Export:** Supports exporting large volumes of data (attachments, channels, profile pictures) to ZIP files.
*   **Bulk Data Import:** Processes uploaded ZIP files to import data into the system, including validation for file structure and security (e.g., preventing "zip slip" attacks).
*   **Content Extraction:** Automatically extracts text content from uploaded files for indexing, while skipping binary formats (images, videos).
*   **User Reporting:** Generates CSV reports of user data, handling large datasets via pagination and batch processing.
*   **Database Migrations:** Executes database schema migrations in batches to avoid table locks, verifying cluster consistency before proceeding.

### Maintenance & Cleanup
*   **Retention Policy Enforcement:** Automatically deletes old import and export files based on configured retention days.
*   **Data Cleanup:** Removes expired posts (e.g., "Burn on Read" messages) and cleans up empty or orphaned draft records.
*   **Storage Migration:** Migrates file paths in S3-compatible storage backends to new formats.

### Communication & Intelligence
*   **Invitation Management:** Resends team invitation emails to users who have not yet accepted them after a configurable duration.
*   **AI Recaps:** Processes AI-driven summaries of channel activity, aggregating results and updating status for users.
*   **Admin Notifications:** Sends alerts to administrators regarding system upgrades, trial expirations, and plugin events.

## Target Audience
*Not explicitly documented in the codebase.*

## Business Domain Context
This module operates within the domain of **Enterprise Communication and Collaboration**. It handles the backend logistics required to support large-scale data management, user administration, and system hygiene. The jobs implemented reflect needs common to enterprise platforms, such as compliance (data retention), mobility (import/export), and user administration (invitations, reporting).

## High-Level Architecture

The system is composed of three primary layers that coordinate to process work:

```mermaid
graph TD
    subgraph "Scheduling Layer"
        Schedulers[Periodic/Daily Schedulers]
    end

    subgraph "Orchestration Layer"
        JobServer[JobServer]
        Watcher[Watcher]
    end

    subgraph "Execution Layer"
        Workers[Worker Pool]
        BatchWorkers[Batch Workers]
    end

    subgraph "Storage"
        DB[(Database)]
    end

    Schedulers -- "Creates Job" --> JobServer
    JobServer -- "Persists State" --> DB
    Watcher -- "Polls for Pending Jobs" --> DB
    Watcher -- "Dispatches Job" --> Workers
    Workers -- "Executes Logic" --> BatchWorkers
    BatchWorkers -- "Updates Progress/Status" --> JobServer
```

*   **Schedulers:** Determine *when* a job should run (e.g., every 24 hours). They create job instances in the database.
*   **JobServer:** Acts as the central controller. It manages job state, handles API requests to create jobs, and coordinates the workers.
*   **Watcher:** A background process that polls the database for jobs marked as "Pending" and dispatches them to the appropriate worker.
*   **Workers:** The execution engines. There are `SimpleWorkers` for one-off tasks and `BatchWorkers` for long-running processes that require iteration.

## Technology Stack Summary
*   **Language:** Go (Golang)
*   **Concurrency Model:** Goroutines and Channels for worker communication and control loops.
*   **Data Storage:** Relational Database (accessed via a Store interface).
*   **Logging:** Structured logging (via `mlog`).

## Key Metrics and Scale Information
The following operational constraints and configurations are explicitly defined in the code:

*   **Batch Sizes:**
    *   **S3 Path Migration:** Processes files in batches of 100.
    *   **Content Extraction:** Processes files in batches of 1,000.
    *   **User CSV Export:** Processes users in batches of 100.
*   **Timing:**
    *   **Delays:** Batch workers often include configurable delays between iterations (e.g., 1 second) to manage system load.
    *   **Polling:** The watcher uses a polling interval to check for new jobs.
*   **Retries:** Specific jobs, such as the S3 Path Migration, implement retry logic (e.g., up to 3 times with a 15-second delay) for database operations.


---

## Summary

# Module Overview: Job Scheduler
