# Use Cases: server/enterprise/message_export/shared

**Tier:** module
**Angle:** use_cases
**Target:** `server/enterprise/message_export/shared`

---

This documentation describes the user-facing workflows and business processes implemented in the `server/enterprise/message_export/shared` module. This module serves as the core transformation engine for enterprise-grade message export and compliance auditing.

## Overview
The module provides the logic to transform raw system data (posts, files, and channel history) into a standardized, format-agnostic structure (`GenericExportData`). This allows the system to support regulatory compliance requirements by generating detailed logs of communication and membership activity within a specified time window.

## User Roles and Personas
**Not explicitly defined in code.** While the module is part of "Enterprise Features," the provided code does not contain specific role-based access control (RBAC) or user persona definitions.

## Key User Journeys and Workflows

### 1. Generating a Compliance Export Batch
This is the primary workflow orchestrated by the system to gather and format data for a specific export period.
*   **Trigger:** Execution of an export job (evidenced by `JobData` and `RunExportResults`).
*   **Process:**
    1.  The system identifies a batch of posts using keyset pagination based on `posts.updateat` and `posts.id` (defined in `shared.go`).
    2.  The system calls `GetGenericExportData` to assemble raw parameters into a structured format.
    3.  Channel metadata is resolved, including team information and display names (`MetadataChannel`).
    4.  The system identifies channels that must be included even if they have no posts, provided they had join/leave activity during the batch window.
*   **Result:** A `GenericExportData` object containing `ChannelExport` entries, file details, and membership events.

### 2. Auditing Message Revisions (Edits and Deletions)
To meet compliance standards, the system ensures that the history of a message is preserved, not just its final state.
*   **Workflow:** When a post is edited, the system splits the event into two distinct export entries:
    *   **EditedOriginalMsg:** Contains the pre-edited content with a new unique ID.
    *   **EditedNewMsg:** Contains the post-edited content with the original ID.
*   **Logic:** This transformation is handled within the `PostExport` structure logic to maintain a clear mental model for auditors reviewing the export.

### 3. Monitoring Channel Membership History
The system tracks when users enter or exit communication channels to provide a complete audit trail of who had access to information at any given time.
*   **Workflow:**
    *   **Join Events:** Recorded via `JoinExport`, capturing the user type (user or bot) and the specific timestamp.
    *   **Leave Events:** Recorded via `LeaveExport`.
    *   **Implicit Joins:** If a user appears in a post but is missing from the explicit history, the system detects and records an "implicit join" (evidenced in `shared_test.go`).
    *   **Export Period Close-out:** At the end of an export period, the system generates synthetic "Leave" events (`ClosedOut: true`) for all users still in a channel to ensure the audit log for that specific period is "closed" (`LeaveExport` struct).

### 4. Tracking File Attachments and Transfers
The system logs the lifecycle of file uploads associated with messages.
*   **Workflow:**
    *   For every post with attachments, the system generates a `FileUploadStartExport` entry.
    *   Upon completion or failure, a corresponding `FileUploadStopExport` entry is generated with a status (e.g., "Completed").
    *   The system resolves file attachments to include user emails and start times in the export log.

## Business Process Flows

### Export State Persistence
The system manages long-running export jobs by serializing their state into a format that can be stored and resumed.
1.  **Serialization:** `JobDataToStringMap` converts the current state (cursors, metrics, file transfer stats) into a string map.
2.  **Persistence:** Only specific fields (`JobDataExported`) are persisted to the job data store; transient runtime fields like `BatchPath` are excluded.
3.  **Resumption:** `StringMapToJobDataWithZeroValues` parses the map back into a `JobData` struct to continue the export from the last known cursor.

### Membership Validation Rules
*   **Deactivation Rule:** Users who were deactivated before the export time window (`UserDeleteAt < export time`) are excluded from join and leave audit logs.
*   **Batch Integrity:** Channels with no posts but with membership activity within the batch window are mandatory inclusions in the export.

## Sequence of Data Transformation
The following flow describes how raw data is processed into the final export format:

1.  **Input:** Raw database records (Posts, FileInfo, ChannelMemberHistory).
2.  **Enrichment:** `GetGenericExportData` maps raw IDs to metadata (User emails, Team names).
3.  **Transformation:**
    *   Posts are converted to `PostExport` (handling Edits/Deletions).
    *   Files are converted to Start/Stop events.
    *   Memberships are converted to Join/Leave events.
4.  **Aggregation:** Data is grouped into `ChannelExport` objects.
5.  **Final Output:** A `GenericExportData` container is produced, ready for serialization into specific formats (CSV, XML, etc.).

## Edge Cases and Error Handling
*   **Missing Metadata:** The system returns errors if channel metadata cannot be looked up during the transformation process.
*   **Data Processing Failures:** Explicit errors are returned for failures in processing post attachments or parsing job data string maps.
*   **Simultaneous Updates:** The system handles posts with identical timestamps by using the post ID as a secondary sort key in the pagination logic.
*   **Synthetic Events:** The system automatically handles the "Close Out" of memberships at the end of an export window to prevent open-ended audit trails.


---

## Summary

This documentation describes the user-facing workflows and business processes implemented in the `server/enterprise/message_export/shared` module. This module serves as the core transformation engine for enterprise-grade message export and compliance auditing.
