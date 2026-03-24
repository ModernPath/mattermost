# Interfaces: server/platform/services/slackimport

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/slackimport`

---

This documentation describes the interfaces, integration points, and data protocols for the `slackimport` module. This module is responsible for ingesting, parsing, and transforming Slack export data into Mattermost-compatible formats.

## Overview

The `slackimport` module provides a service-level interface for migrating workspace data from Slack to Mattermost. It operates primarily on a Slack export ZIP archive, performing data transformation on JSON structures and text markup before persisting the data via dependency-injected actions.

## Programmatic Interface

### Service Entry Points

The module is accessed through the `SlackImporter` struct. It provides two constructors and one primary execution method.

| Function | Purpose | Visibility |
| :--- | :--- | :--- |
| `New(store, actions, config)` | Initializes a standard importer instance. | Public |
| `NewWithAdminFlag(store, actions, config, isAdmin)` | Initializes an importer with security controls for administrative imports. | Public |
| `SlackImport(file, teamId)` | Processes the Slack ZIP archive and executes the import workflow for a specific team. | Public |

**`SlackImport` Execution Details:**
- **Input:** A ZIP archive (provided as an `io.Reader` or similar) and a target `teamId`.
- **Output:** Returns a `*model.AppError` on failure and a `*bytes.Buffer` containing a log of the import process.

### Dependency Injection (Actions Struct)
The module integrates with the rest of the Mattermost system through the `Actions` struct. This interface allows the importer to perform side effects without being tightly coupled to the underlying database or file storage implementations.

**Required Action Capabilities:**
- User creation and management.
- Channel creation and membership management.
- Post creation.
- File uploading and attachment handling.
- Bot user management (for the import process).

## Data Protocols and Formats

### Input: Slack Export Archive Structure
The module expects a ZIP file containing specific JSON files and directory structures.

| File/Directory | Description |
| :--- | :--- |
| `channels.json` | Public channel metadata. |
| `users.json` | User profiles and metadata. |
| `dms.json` | Direct message channel definitions. |
| `groups.json` | Private channel definitions. |
| `mpims.json` | Multi-party direct message definitions. |
| `__uploads/` | Directory containing file attachments. |
| `[ChannelID]/` | Subdirectories named after channel IDs containing post data in JSON format. |

### Internal Data Models (Slack Entities)
The module parses Slack's proprietary JSON into the following internal structures before transformation:

- **`slackUser`**: Contains `Id`, `Username`, and a `slackProfile` (first name, last name, email).
- **`slackChannel`**: Contains `Id`, `Name`, `Creator`, `Members`, and `slackChannelSub` (Purpose, Topic).
- **`slackPost`**: Contains `Text`, `User`, `Timestamp`, `BotId`, and `Attachments`.
- **`slackFile`**: Represents attachments within posts.
- **`slackComment`**: Represents comments on Slack posts.

### Data Transformation Rules
The module implements a transformation pipeline to ensure Slack data matches Mattermost constraints:

- **Timestamps**: Slack timestamps (seconds) are converted to Unix milliseconds.
- **Channel Names**: Sanitized to match the regex `^[a-zA-Z0-9\-_]+$`. Names are trimmed of surrounding underscores/hyphens. If a name becomes a single character, it is prefixed with `slack-channel-`.
- **User Mentions**: Slack syntax `<@U123>` is resolved to `@username`. Special mentions like `@here`, `@channel`, and `@everyone` are converted to `@here`, `@channel`, and `@all`.
- **Channel Mentions**: Slack syntax `<#C123>` is converted to Mattermost format `~channelname`.
- **Text Markup**:
    - Bold: `*text*` → `**text**`
    - Strikethrough: `~text~` → `~~text~~`
    - Blockquotes: `&gt;` → `>`
    - Links: `<url|text>` → `[text](url)`

## Integration Constraints and Limits

### Resource Constraints
- **Maximum File Size**: The module enforces a limit of 70MB (`slackImportMaxFileSize`) for any individual file found within the Slack import ZIP.
- **String Truncation**:
    - Channel Display Name: Max 64 characters.
    - Channel Name: Max 64 characters.
    - Channel Purpose: Max 250 characters.
    - Channel Header: Max 1024 characters.

### Validation Rules
- **Emails**: If a Slack user record lacks an email address, a placeholder is generated: `username@example.com`.
- **Channel Names**: Must consist of alphanumeric characters, underscores, or hyphens.

## Error Handling

The module utilizes the following error handling strategies:
- **High-level Failures**: Returns `*model.AppError` for critical issues (e.g., invalid ZIP, database failure).
- **Parsing Resilience**: The `slackParseChannels`, `slackParseUsers`, and `slackParsePosts` functions log warnings via `mlog` when encountering malformed data but attempt to return partial results to prevent the entire import from failing.
- **Regex Failures**: Logs warnings for regex compilation failures and returns default/original values to ensure the pipeline continues.


---

## Summary

This documentation describes the interfaces, integration points, and data protocols for the `slackimport` module. This module is responsible for ingesting, parsing, and transforming Slack export data into Mattermost-compatible formats.
