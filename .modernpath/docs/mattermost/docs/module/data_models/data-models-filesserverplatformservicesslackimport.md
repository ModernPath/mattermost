# Data Models: server/platform/services/slackimport

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/services/slackimport`

---

This document details the data models, structures, and validation rules used by the `slackimport` service to transform Slack export data into Mattermost-compatible formats.

## Overview

The `slackimport` module defines a set of internal data structures that mirror the JSON schema of a Slack export. These structures act as an intermediate layer, allowing the service to parse, sanitize, and transform Slack entities (users, channels, posts, and files) before persisting them into the Mattermost database via a dependency-injected `Actions` layer.

## Entity Definitions

The following structures are explicitly defined within `slackimport.go` and `converters.go` to represent Slack's data model.

### Slack Workspace Entities

| Entity | Description | Fields (Explicitly Declared) |
| :--- | :--- | :--- |
| `slackUser` | Represents a Slack user account. | `Id`, `Username`, `Profile` (type `slackProfile`) |
| `slackProfile` | Nested details within a Slack user. | `FirstName`, `LastName`, `Email` |
| `slackChannel` | Represents a Slack channel (Public, Private, DM, or MPIM). | `Id`, `Name`, `Creator`, `Members` (slice of IDs), `Purpose` (type `slackChannelSub`), `Topic` (type `slackChannelSub`) |
| `slackChannelSub` | Metadata for channel purpose or topic. | `Value`, `Creator`, `LastSet` |
| `slackPost` | Represents a message within a channel. | `User`, `BotId`, `Text`, `TimeStamp`, `Type`, `Attachments` (slice of `slackFile`), `File` (type `slackFile`), `ReplyTo` |
| `slackFile` | Represents a file attachment. | `Id`, `Name`, `Title`, `Mimetype`, `Size`, `URLPrivate` |
| `slackComment` | Represents a comment on a Slack post. | `User`, `TimeStamp`, `Comment` |

### Service Configuration & State

*   **`SlackImporter`**: The primary service struct. It holds references to the Mattermost `store`, an `Actions` struct for side effects, configuration settings, and an `IsAdmin` flag to determine security context.
*   **`Actions`**: A dependency injection struct containing callback functions for creating users, creating channels, and uploading files.

## Relationships

Based on the struct definitions, the following relationships exist within the Slack data model:

*   **User to Post**: A `slackPost` references a `User` ID or a `BotId`.
*   **Channel to User**: A `slackChannel` contains a list of `Members` (User IDs) and a `Creator` (User ID).
*   **Post to File**: A `slackPost` can contain multiple `Attachments` or a single `File` object.
*   **Channel to Post**: While not a direct struct field, the service logic (in `SlackImport`) associates posts with channels based on the directory structure of the ZIP export (subdirectories named after channel IDs).

### Entity Relationship Diagram (Slack Export Schema)

```mermaid
erDiagram
    slackUser ||--o{ slackChannel : "creates"
    slackUser ||--o{ slackPost : "authors"
    slackUser ||--o{ slackComment : "authors"
    slackUser {
        string Id
        string Username
    }
    slackUser ||--|| slackProfile : "has"
    slackProfile {
        string FirstName
        string LastName
        string Email
    }
    slackChannel ||--o{ slackUser : "contains members"
    slackChannel {
        string Id
        string Name
        string Creator
    }
    slackChannel ||--|| slackChannelSub : "has purpose/topic"
    slackPost ||--o{ slackFile : "contains"
    slackPost {
        string User
        string BotId
        string Text
        string TimeStamp
    }
```

## Data Validation and Constraints

The module enforces several constraints and validation rules during the transformation process:

### Field Constraints
*   **Channel Name**: Must match the regex `^[a-zA-Z0-9\-_]+$`.
*   **Max File Size**: Individual files within the import ZIP are limited to **70MB** (`slackImportMaxFileSize`).
*   **Channel Display Name/Name**: Truncated to **64 characters**.
*   **Channel Purpose**: Truncated to **250 characters**.
*   **Channel Header**: Truncated to **1024 characters**.

### Transformation Rules
*   **Timestamps**: Slack timestamps (strings in seconds) are converted to Unix timestamps in **milliseconds** (int64).
*   **Channel Names**: Leading/trailing underscores and hyphens are trimmed. If a name becomes a single character, it is prefixed with `slack-channel-`.
*   **User Mentions**: Slack syntax `<@U123>` is converted to Mattermost `@username`. Special mentions `@here`, `@channel`, and `@everyone` are mapped to Mattermost `@here`, `@channel`, and `@all`.
*   **Channel Mentions**: Slack syntax `<#C123>` is converted to Mattermost `~channelname`.
*   **Markup**:
    *   Slack blockquotes (`&gt;`) convert to Markdown `>`.
    *   Slack bold (`*text*`) converts to Markdown `**text**`.
    *   Slack strikethrough (`~text~`) converts to Markdown `~~text~~`.
    *   Slack links (`<url|text>`) convert to Markdown `[text](url)`.

## Persistence and Storage

The module does not define its own database tables. Instead, it interacts with the Mattermost data store through the following mechanisms:

*   **Store Interface**: The `SlackImporter` uses the `store.Store` interface to access existing Mattermost data.
*   **Actions Layer**: The `Actions` struct defines the interface for persisting new entities:
    *   `CreateUser`: Persists `model.User`.
    *   `CreateChannel`: Persists `model.Channel`.
    *   `DoPost`: Persists `model.Post`.
    *   `UploadFile`: Handles file binary storage.
*   **File System**: The import process expects a specific ZIP structure containing `channels.json`, `users.json`, `dms.json`, `groups.json`, and `mpims.json`. Temporary file handling is used for processing ZIP contents.

## Data Migration Patterns

The service follows a "Parse-Transform-Load" pattern:
1.  **Parse**: `parsers.go` uses `json.NewDecoder` to stream Slack JSON into the internal `slack*` structs.
2.  **Transform**: `converters.go` applies regex and string manipulation to align Slack data with Mattermost's Markdown and naming requirements.
3.  **Load**: The `SlackImporter` iterates through the transformed objects and calls the `Actions` functions to persist them into the target Mattermost instance.

**Note on Error Handling**: The parsers are designed to be resilient; they log warnings via `mlog` for individual record failures but continue processing the rest of the file to allow for partial imports.


---

## Summary

This document details the data models, structures, and validation rules used by the `slackimport` service to transform Slack export data into Mattermost-compatible formats.
