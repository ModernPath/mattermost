# Interfaces: server/channels/app/imports

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/imports`

---

# Interfaces Documentation: `server/channels/app/imports`

## Overview
This module provides the **data schema definitions** and **validation interfaces** for bulk import operations within the Channels Core subsystem. It does not define REST endpoints or network protocols itself but serves as the integration layer for parsing and validating incoming import data.

The module acts as a gatekeeper for import integrity, exposing a programmatic API for validating data structures (Teams, Channels, Users, Roles, Schemes) against system constraints before they are persisted.

## Data Contract (Import Schema)
The module defines the data structures used to deserialize bulk import data (JSON/JSONL format). These structures represent the input format contract for the import process.

**Defined in:** `server/channels/app/imports/import_types.go`

### Root Structures
*   **`LineImportData`**: Top-level wrapper for a single line of import data. It acts as a discriminated union, containing a `Type` field to determine the specific entity data enclosed.
*   **`VersionInfoImportData`**: Metadata structure containing the import file's generator, version, and creation timestamp.

### Entity Import Structures
*   **`TeamImportData`**: Defines properties for importing a Team, including name, display name, type (Open/Invite), description, and scheme reference.
*   **`ChannelImportData`**: Defines properties for importing a Channel, including team association, name, display name, type, header, purpose, and scheme reference.
*   **`UserImportData`**: Comprehensive structure for importing a User, including authentication data, preferences, theme, notification settings, and team memberships.
*   **`BotImportData`**: Defines properties for importing a Bot user, including owner and description.
*   **`SchemeImportData`**: Defines properties for importing a Scheme, including scope, name, display name, description, and default role references.
*   **`RoleImportData`**: Defines properties for importing a Role, including name, display name, description, and permissions.

### Content and Interaction Structures
*   **`PostImportData`**: Defines a standard post, including metadata, content, and associated replies or reactions.
*   **`ReplyImportData`**: Represents a reply post, including flags, reactions, and attachments.
*   **`DirectChannelImportData`**: Defines a direct message channel, including members, participants, and header info.
*   **`DirectPostImportData`**: Defines a post within a direct message channel.
*   **`DirectChannelMemberImportData`**: Represents a member of a direct message channel with specific notification and mention state.
*   **`ReactionImportData`**: Represents a reaction to a post by a user.
*   **`EmojiImportData`**: Defines a custom emoji import, including name and image data.

### Supporting Structures
*   **`Avatar`**: Embedded struct representing user or bot avatar images. It supports both file paths and raw zip file data.
*   **`UserNotifyPropsImportData`**: Specific notification preferences for a user (desktop, email, mobile).
*   **`UserTeamImportData`**: Represents a user's membership in a team, including roles and specific channel memberships within that team.
*   **`UserChannelImportData`**: Represents a user's membership and state within a specific channel (favorites, mention counts, last viewed).
*   **`UserChannelNotifyPropsImportData`**: Channel-specific notification preferences for a user.

## Validation Interface
The module exposes a set of exported functions that constitute the validation logic for the import process. These functions enforce business rules and data integrity constraints.

**Defined in:** `server/channels/app/imports/import_validators.go`

### Validation Functions
All validation functions follow a consistent signature pattern: accepting a specific `*ImportData` struct and returning a `*model.AppError` if validation fails (or `nil` on success).

| Function Name | Input | Purpose |
| :--- | :--- | :--- |
| **`ValidateSchemeImportData`** | `SchemeImportData` | Validates scheme scope ('team' or 'channel'), required role combinations based on scope, name validity, and description constraints. |
| **`ValidateRoleImportData`** | `RoleImportData` | Validates role name, display name, description, and ensures permissions are valid system permissions. |
| **`ValidateTeamImportData`** | `TeamImportData` | Validates team name (length, reserved status, valid characters), display name, type (Open or Invite), description, and scheme reference. |
| **`ValidateChannelImportData`** | `ChannelImportData` | Validates team reference, name, display name (defaults to name if missing), type, header, purpose, and scheme reference. |
| **`ValidateUserImportData`** | `UserImportData` | Validates user profile image paths (checking they are within the expected base path) and verifies file existence on disk. |

### Utility Functions
*   **`IsRootJsonlFile`**: Accepts a file path string and returns a boolean. It determines if the file is a `.jsonl` file located at the root of an archive, used to locate import manifests while ignoring exported attachments in subdirectories.

## Error Handling Protocol
The module utilizes a standardized error handling mechanism for validation failures.

*   **Error Type**: Functions return `*model.AppError` objects upon validation failure.
*   **Status Codes**: Errors typically include HTTP status codes, specifically `BadRequest` (for invalid data) or `NotFound` (for missing references/files).
*   **Error Detail**: Error objects contain specific error messages and translation keys to inform the client of the exact validation failure.
*   **Pattern**: The module employs an early return pattern, exiting the validation function immediately upon detecting the first failure.

## Dependencies and Integration
This module integrates with the broader Mattermost system via the following internal dependencies:

*   **`github.com/mattermost/mattermost/server/public/model`**: Heavily relied upon for shared types (e.g., `ChannelType`, `CustomStatus`) and the `AppError` structure used for error reporting.
*   **`github.com/mattermost/mattermost/server/public/shared/mlog`**: Used for logging operations (evidenced in `import_validators.go`).

### External/Runtime Dependencies
*   **`encoding/json`**: Used for deserializing the import data structures.
*   **`archive/zip`**: Used for handling raw zip file data within import structures (e.g., Avatar images).
*   **`os` & `path/filepath`**: Used for file system checks during user validation (e.g., checking profile image existence).

## Constraints and Limitations
*   **No HTTP Endpoints**: This module does not define REST or GraphQL endpoints. It provides the logic layer *behind* such endpoints.
*   **No Authentication/Authorization**: No authentication or authorization logic is present in this module; it is purely focused on data validation and schema definition.
*   **No Rate Limiting**: No rate limiting or quota management logic is present in the provided code.


---

## Summary

# Interfaces Documentation: `server/channels/app/imports`
