# Use Cases: server/platform/services/slackimport

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/services/slackimport`

---

# Use Cases Documentation: Slack Import Service

This document describes the user-facing workflows and business processes implemented in the `slackimport` module. This service facilitates the migration of workspace data from Slack to Mattermost.

## User Roles and Personas

*   **System Administrator:** Indicated by the `NewWithAdminFlag` constructor, which enables security controls for imports performed with administrative privileges. The system distinguishes between standard imports and those flagged for administrative oversight.

## Key User Journeys and Workflows

### Workspace Migration (Slack to Mattermost)
The primary workflow is the ingestion and transformation of a Slack export archive into the Mattermost environment.

1.  **Archive Submission:** The user provides a Slack export ZIP file to the system.
2.  **Archive Validation:** The system scans the root of the ZIP file for required metadata files: `channels.json`, `users.json`, `dms.json`, `groups.json`, and `mpims.json`.
3.  **User Provisioning:** 
    *   The system parses Slack user profiles.
    *   If a Slack user lacks an email address, the system automatically generates a placeholder (e.g., `username@example.com`) to satisfy Mattermost requirements.
4.  **Channel Creation:**
    *   The system creates Public channels, Private channels, Direct Messages (DMs), and Multi-person Direct Messages (MPIMs).
    *   Channel names are automatically sanitized to meet Mattermost naming constraints (e.g., removing leading/trailing underscores or hyphens).
5.  **Content Ingestion:**
    *   The system iterates through subdirectories named after Slack channel IDs to locate and parse post data.
    *   Message text is transformed from Slack's proprietary format to Mattermost Markdown.
    *   Files located in the `__uploads` directory within the ZIP are processed and attached to their respective posts.

## Business Process Flows

### Content Transformation Logic
When importing messages, the system applies specific business rules to ensure data consistency:

*   **Timestamp Conversion:** Slack timestamps (seconds) are converted to Mattermost-compatible millisecond Unix timestamps.
*   **Mention Mapping:**
    *   Slack-specific mentions like `<@U123>` are converted to `@username`.
    *   Special mentions `@here`, `@channel`, and `@everyone` are mapped to Mattermost's `@here`, `@channel`, and `@all`.
    *   Channel links like `<#C123>` are converted to `~channelname`.
*   **Markup Translation:**
    *   Bold (`*text*` to `**text**`), strikethrough (`~text~` to `~~text~~`), and blockquotes (`&gt;` to `>`) are translated to standard Markdown.
    *   Slack links (`<url|text>`) are converted to Markdown links (`[text](url)`).

### Data Sanitization and Constraints
The system enforces several constraints during the import process:

*   **File Size Limit:** Individual files within the Slack import ZIP are restricted to a maximum of 70MB (`slackImportMaxFileSize`).
*   **Channel Name Formatting:** 
    *   Names must match the pattern `^[a-zA-Z0-9\-_]+$`.
    *   Single-character channel names are automatically prefixed with `slack-channel-` to prevent collisions or invalid identifiers.
*   **Property Truncation:** To prevent database errors, the system truncates Slack data that exceeds Mattermost limits:
    *   **Display Name/Name:** Max 64 characters.
    *   **Purpose:** Max 250 characters.
    *   **Header:** Max 1024 characters.

## Edge Cases and Error Handling

*   **Partial Import Resilience:** The system is designed to continue the import even if specific JSON parsing errors occur (e.g., in `slackParseChannels` or `slackParsePosts`). It logs warnings but attempts to process the remaining valid data.
*   **Missing User Emails:** As noted in the user provisioning workflow, the system handles Slack users who do not have an email address by generating a default one rather than failing the user import.
*   **Regex Failures:** If a regular expression for text transformation fails to compile, the system logs a warning and returns the original text to prevent the entire import from crashing.
*   **Invalid Timestamps:** If a Slack timestamp is malformed, the system defaults to the current time and logs a warning.

## Common Usage Patterns

*   **Dependency-Injected Actions:** The import process relies on an `Actions` structure. This pattern indicates that the actual creation of users, channels, and file uploads is handled by external service providers, while this module focuses on the orchestration and transformation of the Slack data.
*   **Limited Resource Reading:** The system uses limited readers when processing files from the ZIP archive to prevent resource exhaustion (Zip Bomb protection).


---

## Summary

# Use Cases Documentation: Slack Import Service
