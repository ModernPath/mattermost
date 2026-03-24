# Overview: server/enterprise/message_export/shared

**Tier:** module
**Angle:** overview
**Target:** `server/enterprise/message_export/shared`

---

# Executive Summary: Enterprise Message Export Shared Module

The `server/enterprise/message_export/shared` module provides the foundational logic and data structures required to facilitate regulatory message export compliance. Its primary purpose is to transform raw database records—such as posts, file attachments, and channel memberships—into a standardized, format-agnostic structure. This allows the system to generate comprehensive message histories for compliance auditing, regardless of the final output format (e.g., CSV, XML, or GlobalRelay).

By centralizing the business logic for data transformation, the module ensures that complex events like message edits and deletions are captured accurately. For example, it maintains a clear audit trail by splitting edited messages into separate "original" and "new" entries and by generating synthetic "leave" events for users who are still active at the end of an export window. This ensures that compliance officers receive a complete and logical view of communication history within a specific timeframe.

## Business Purpose and Goals

The primary business purpose of this module is to support **Enterprise Compliance**. It is designed to:
*   **Ensure Data Integrity:** Accurately reconstruct the state of messages and channel memberships over a specific time range.
*   **Facilitate Regulatory Auditing:** Provide a structured format that captures not just the final state of a message, but its evolution (edits and deletions).
*   **Manage Large-Scale Exports:** Support batched processing of millions of records through robust state management and pagination.

## Key Capabilities and Features

*   **Standardized Data Transformation:** Converts internal database models into a `GenericExportData` format that includes enriched context such as user types (user vs. bot) and update types.
*   **Message Lifecycle Tracking:** 
    *   **Edits:** Splits edited posts into two distinct entries (`EditedOriginalMsg` and `EditedNewMsg`) to preserve the original content and the updated content.
    *   **Deletions:** Explicitly flags deleted posts and deleted files within the export.
*   **Channel Membership History:** Tracks user join and leave events. It includes logic to detect "implicit joins" (users found in posts but missing from explicit history) and creates "close out" events for users still in a channel when an export period ends.
*   **File Attachment Auditing:** Captures the lifecycle of file uploads, generating specific "Start" and "Stop" events for file attachments to provide a timeline of file sharing activities.
*   **Export Job State Management:** Utilizes a `JobData` structure to track the progress of long-running export tasks, including pagination cursors (based on update time and ID) and performance metrics.
*   **Persistence Utilities:** Provides mechanisms to serialize and deserialize export job states into string maps for storage in the system's job data property bag.

## Target Audience/Users

*   **Not explicitly documented** in the codebase, though the features are designed for compliance administrators and automated archiving systems.

## Business Domain Context

The module operates within the **Enterprise Information Archiving** and **Compliance** domain. It specifically handles the "Shared" logic that sits between the raw data store and various export formatters, ensuring consistent business rule application across different export types.

## High-Level Architecture

The module acts as a transformation layer between the Mattermost data store and the export output engines.

*   **Data Access Layer (`MessageExportStore`):** An interface that abstracts the retrieval of posts, channels, and file information.
*   **Transformation Engine (`GetGenericExportData`):** The core logic that assembles raw records into the generic export format.
*   **State Management (`JobData`):** Tracks the progress of batches, ensuring no data is missed during large exports.
*   **Output Model (`GenericExportData`):** The final, structured container holding all posts, attachments, and membership events for a specific export batch.

## Technology Stack Summary

*   **Language:** Go (Golang)
*   **Data Formats:** JSON (for metadata serialization)
*   **External Libraries:** `github.com/pkg/errors` for error handling; `github.com/stretchr/testify` for testing.
*   **Internal Dependencies:** Integrates with Mattermost's core `model`, `filestore`, and `mlog` (logging) components.

## Key Metrics and Scale Information

*   **Estimated Scale:** The module includes a hardcoded estimate of **10,000,000 posts** for export jobs, indicating it is designed to handle high-volume enterprise environments.
*   **Batching Logic:** Uses keyset pagination based on `posts.updateat` and `posts.id` to ensure consistent performance regardless of total dataset size.
*   **Performance Tracking:** The `RunExportResults` and `WriteExportResult` structures track counts of created, edited, and deleted posts, as well as file operations and timing metrics for each export run.


---

## Summary

# Executive Summary: Enterprise Message Export Shared Module
