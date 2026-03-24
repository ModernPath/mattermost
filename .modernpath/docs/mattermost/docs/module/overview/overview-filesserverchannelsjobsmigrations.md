# Overview: server/channels/jobs/migrations

**Tier:** module
**Angle:** overview
**Target:** `server/channels/jobs/migrations`

---

# Executive Summary: Database Migration Jobs Module

## Overview
This module provides the infrastructure for managing and executing database migrations within the Job Scheduler subsystem. It addresses the challenge of applying complex, large-scale data updates—such as permission upgrades—without disrupting the live system or requiring manual intervention. The module ensures that data transformations are executed reliably, sequentially, and can recover automatically if a process stalls.

The system provides value by treating migrations as background jobs that can be tracked, paused, resumed, and retried. It ensures data integrity by enforcing a strict order of operations and maintaining a persistent record of which migrations have been completed. By automating the detection of stalled ("wedged") jobs and handling incremental updates in batches, the system minimizes downtime and maintenance overhead during software upgrades.

## Business Purpose and Goals
The code does not contain an explicit mission statement or business goal document. However, based on the implemented logic, the module's purpose is to:
*   Automate the execution of database schema and data migrations.
*   Ensure system stability during updates by processing data in batches rather than locking the system.
*   Guarantee that migrations are completed exactly once, in a specific order.

## Key Capabilities and Features
Based on the implemented code, the module provides the following capabilities:

*   **Automated Job Scheduling:** The system automatically polls for pending migrations every 60 seconds and schedules them for execution without human intervention.
*   **Stalled Job Recovery:** The system monitors job activity and automatically detects "wedged" jobs (jobs that have been inactive for more than 1 hour). These stalled jobs are rescheduled to ensure completion.
*   **State Tracking:** A central registry tracks the status of every migration, distinguishing between `completed`, `in_progress`, and `unscheduled` states by querying a system table.
*   **Resumable Batch Processing:** For large data updates (e.g., Advanced Permissions Phase 2), the system processes records in batches. It saves progress (such as the last processed Team ID or Channel ID), allowing the job to resume exactly where it left off if interrupted.
*   **Sequential Execution:** Migrations are configured to run in a strictly defined order to prevent data dependency issues.
*   **Graceful Cancellation:** The system supports immediate stopping of migration jobs if a shutdown or cancellation signal is received.

## Target Audience/Users
*Not explicitly documented in the codebase.*

## Business Domain Context
This module operates within the **Job Scheduler** subsystem of a Mattermost server environment. It specifically handles the **Database Migration** domain, focusing on the transition of data structures (such as moving from basic to advanced permissions). The logic interacts directly with the persistence layer (Store) to modify `TeamMembers` and `ChannelMembers` data.

## High-Level Architecture
The module consists of three core components that interact to manage the migration lifecycle:

1.  **The Scheduler:** The controller component. It determines the next time to run a job (every 60 seconds), checks the current state of migrations via the `GetMigrationState` function, and decides if a new job needs to be created or if an old one is wedged.
2.  **The Worker:** The execution component. It listens for jobs, claims them, and runs the specific migration logic (e.g., `runAdvancedPermissionsPhase2Migration`). It handles the batch processing loop, updating progress and managing cancellation signals.
3.  **The Registry (Migrations List):** The configuration component. It defines the list of available migration keys (e.g., "AdvancedPermissionsPhase2") and provides the logic to determine if a migration is `completed` by checking system records.

**Data Flow:**
The Scheduler checks the Registry for status -> Scheduler creates a Job -> Worker picks up the Job -> Worker updates the Database in batches -> Worker marks the Job as Success in the System Table.

## Technology Stack Summary
*   **Language:** Go (Golang)
*   **Concurrency Primitives:** Channels, Atomic Operations, Context (for cancellation handling)
*   **Data Serialization:** JSON (for storing job progress data)
*   **Testing Framework:** `testify` (for assertions and test requirements)

## Key Metrics and Scale Information
The following operational parameters are defined in the code:
*   **Polling Interval:** 60 seconds
*   **Wedged Job Timeout:** 1 hour (jobs inactive for this duration are rescheduled)
*   **Batch Processing Delay:** 100 milliseconds (wait time between processing batches of data)


---

## Summary

# Executive Summary: Database Migration Jobs Module
