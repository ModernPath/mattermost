# Background Job Processing

**Category:** infrastructure

Handles asynchronous processing and scheduled tasks via the Mattermost **job scheduler** (`server/channels/jobs`), not a separate external queue product.

## Implementations

### Job Scheduler

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Background Job Processing in Job Scheduler

### `server/channels/jobs/delete_dms_preferences_migration/delete_dms_preferences_migration.go`
To provide a worker that deletes invalid user preferences regarding direct message visibility limits.

**Key functions:** `MakeWorker`, `doDeleteDmsPreferencesMigrationBatch`

### `server/channels/jobs/delete_empty_drafts_migration/delete_empty_drafts_migration.go`
Provides a batch migration worker to delete empty draft records from the database.

**Key functions:** `MakeWorker`, `parseJobMetadata`, `makeJobMetadata`, `doDeleteEmptyDraftsMigrationBatch`

### `server/channels/jobs/delete_empty_drafts_migration/delete_empty_drafts_migration_test.go`
Test suite for the delete empty drafts migration job functionality

**Key functions:** `TestJobMetadata`, `TestDoDeleteEmptyDraftsMigrationBatch`

### `server/channels/jobs/delete_orphan_drafts_migration/delete_orphan_drafts_migration.go`
To provide a worker that deletes orphaned drafts in batches using a compound key for pagination.

**Key functions:** `MakeWorker`, `parseJobMetadata`, `makeJobMetadata`, `doDeleteOrphanDraftsMigrationBatch`

### `server/channels/jobs/delete_orphan_drafts_migration/delete_orphan_drafts_migration_test.go`
To validate the correctness of the orphan drafts migration job logic and metadata handling.

**Key functions:** `TestJobMetadata`, `TestDoDeleteOrphanDraftsMigrationBatch`

### `server/channels/jobs/hosted_purchase_screening/worker.go`
To manage the cleanup of hosted purchase screening flags after a defined waiting period.

**Key functions:** `MakeWorker`, `isEnabled`, `execute`

### `server/channels/jobs/import_delete/scheduler.go`
Creates and configures the periodic scheduler for import deletion jobs.

**Key functions:** `MakeScheduler`

### `server/channels/jobs/migrations/helper_test.go`
To provide helper utilities for setting up and cleaning up test data in the migrations package.

**Key functions:** `Setup`, `deleteAllJobsByTypeAndMigrationKey`

### `server/channels/jobs/migrations/migrations.go`
To define migration metadata and determine the execution state of specific migration jobs.

**Key functions:** `MakeMigrationsList`, `GetMigrationState`

### `server/channels/jobs/migrations/scheduler.go`
To schedule and manage the execution of database migration jobs, ensuring they run sequentially and recover from failures.

**Key functions:** `MakeScheduler`, `Enabled`, `NextScheduleTime`, `ScheduleJob`, `createJob`



**Key Files:**
  - `server/channels/jobs/delete_dms_preferences_migration/delete_dms_preferences_migration.go`
  - `server/channels/jobs/delete_empty_drafts_migration/delete_empty_drafts_migration.go`
  - `server/channels/jobs/delete_empty_drafts_migration/delete_empty_drafts_migration_test.go`
  - `server/channels/jobs/delete_orphan_drafts_migration/delete_orphan_drafts_migration.go`
  - `server/channels/jobs/delete_orphan_drafts_migration/delete_orphan_drafts_migration_test.go`
  - `server/channels/jobs/hosted_purchase_screening/worker.go`
  - `server/channels/jobs/import_delete/scheduler.go`
  - `server/channels/jobs/migrations/helper_test.go`
  - `server/channels/jobs/migrations/migrations.go`
  - `server/channels/jobs/migrations/scheduler.go`


---
*Exported from ModernPath on 2026-03-24*
