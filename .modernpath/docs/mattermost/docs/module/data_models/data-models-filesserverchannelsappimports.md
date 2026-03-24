# Data Models: server/channels/app/imports

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/imports`

---

# Data Models Documentation: `server/channels/app/imports`

## Overview
This module provides the data structures and validation logic required for bulk importing data into the Channels Core subsystem. It defines a comprehensive set of Data Transfer Objects (DTOs) that map to JSON representations of application entities (Teams, Channels, Users, Posts, etc.) and implements strict validation rules to ensure data integrity before these entities are persisted.

The module does not define database schemas directly but rather the intermediate import structures used to deserialize and validate incoming data. Persistence details are handled by the dependent `model` package.

## Core Data Structures

The data models are defined in `import_types.go` and validated against constraints defined in `import_validators.go`. These structures utilize pointer fields to handle optional or null values during JSON deserialization.

### 1. Import Wrappers & Metadata

| Structure Name | Description | Key Attributes |
| :--- | :--- | :--- |
| **LineImportData** | Top-level wrapper for a single line of import data. It acts as a discriminated union, containing specific entity data based on a 'Type' field. | Type (discriminator) |
| **VersionInfoImportData** | Metadata regarding the origin of the import file. | Generator, Version, Creation Timestamp |

### 2. Organizational Structures

| Structure Name | Description | Key Attributes |
| :--- | :--- | :--- |
| **SchemeImportData** | Defines a scheme (set of permissions) for import. | Scope (team or channel), Name, Display Name, Description, Default Role References |
| **RoleImportData** | Defines a specific role with permissions. | Name, Display Name, Description, Permissions |
| **TeamImportData** | Defines a Team entity to be imported. | Name, Display Name, Type, Description, Scheme Reference |
| **ChannelImportData** | Defines a Channel entity associated with a Team. | Team Reference, Name, Display Name, Type, Header, Purpose, Scheme Reference |

### 3. User & Authentication Structures

| Structure Name | Description | Key Attributes |
| :--- | :--- | :--- |
| **UserImportData** | Comprehensive definition of a User. | Authentication data, Preferences, Theme, Notification settings, Team memberships, Profile Image Path, Profile Image Data |
| **BotImportData** | Defines properties specific to a Bot user. | Owner, Description |
| **Avatar** | Embedded struct representing avatar images. | File Path, Raw Zip File Data |

### 4. Membership & Preference Structures

| Structure Name | Description | Key Attributes |
| :--- | :--- | :--- |
| **UserNotifyPropsImportData** | Global notification preferences for a user. | Desktop, Email, Mobile settings |
| **UserTeamImportData** | Represents a user's membership within a team. | Roles, Channel Memberships (nested) |
| **UserChannelImportData** | Represents a user's state within a specific channel. | Favorites status, Mention counts, Last viewed time |
| **DirectChannelMemberImportData** | Represents a member of a Direct Message channel. | Notification state, Mention state |
| **UserChannelNotifyPropsImportData** | Channel-specific notification preferences. | (Specific channel props) |

### 5. Content & Interaction Structures

| Structure Name | Description | Key Attributes |
| :--- | :--- | :--- |
| **PostImportData** | Defines a standard post. | Metadata, Content, Associated Replies, Reactions |
| **ReplyImportData** | Represents a reply to a post. | Flags, Reactions, Attachments |
| **DirectChannelImportData** | Defines a Direct Message channel. | Members, Participants, Header info |
| **DirectPostImportData** | Defines a post within a Direct Message channel. | (DM Post attributes) |
| **ReactionImportData** | Represents a user's reaction to a post. | Emoji, User reference |
| **EmojiImportData** | Defines a custom emoji import. | Name, Image data |

## Data Validation Rules

The module enforces specific integrity constraints on the import data structures via `import_validators.go`.

### Scheme Validation (`ValidateSchemeImportData`)
*   **Scope Constraint:** The scope must be either `'team'` or `'channel'`.
*   **Team Scope Requirements:** If scope is `'team'`, the following fields are mandatory: `DefaultTeamAdminRole`, `DefaultTeamUserRole`, `DefaultChannelAdminRole`, and `DefaultChannelUserRole`.
*   **Channel Scope Requirements:** If scope is `'channel'`, `DefaultChannelAdminRole` and `DefaultChannelUserRole` are mandatory. `DefaultTeamAdminRole` and `DefaultTeamUserRole` must **not** be present.

### Team Validation (`ValidateTeamImportData`)
*   **Name Constraints:** Names must be lowercase, valid, not reserved, and within the system's `TeamNameMaxLength`.
*   **Type Constraint:** Type must be either `TeamOpen` or `TeamInvite`.

### Channel Validation (`ValidateChannelImportData`)
*   **Type Constraint:** Type must be either `ChannelTypeOpen` or `ChannelTypePrivate`.
*   **Display Name Logic:** If the display name is missing or empty, it defaults to the channel name.

### Role Validation (`ValidateRoleImportData`)
*   **Permissions Constraint:** Permissions listed must be valid system permissions present in `AllPermissions` or `DeprecatedPermissions` lists.

### User Validation (`ValidateUserImportData`)
*   **Image Constraint:** Profile image paths must be within the expected base path, and the file must exist on the disk.

## Entity Relationships (Conceptual)

Based on the struct definitions and validation rules, the following relationships exist within the import data model:

```mermaid
erDiagram
    LineImportData ||--|| VersionInfoImportData : "wraps"
    LineImportData ||--|| TeamImportData : "wraps"
    LineImportData ||--|| ChannelImportData : "wraps"
    LineImportData ||--|| UserImportData : "wraps"
    LineImportData ||--|| PostImportData : "wraps"
    LineImportData ||--|| DirectChannelImportData : "wraps"

    TeamImportData ||--o{ ChannelImportData : "referenced by"
    TeamImportData }o--|| SchemeImportData : "references"

    ChannelImportData }o--|| SchemeImportData : "references"
    ChannelImportData }o--|| TeamImportData : "references"

    UserImportData ||--o{ UserTeamImportData : "contains"
    UserTeamImportData ||--o{ UserChannelImportData : "contains"
    UserImportData ||--|| Avatar : "embedded"

    PostImportData ||--o{ ReplyImportData : "contains"
    PostImportData ||--o{ ReactionImportData : "contains"

    DirectChannelImportData ||--o{ DirectChannelMemberImportData : "contains"
    DirectChannelImportData ||--o{ DirectPostImportData : "contains"
```

## Data Types and Constraints

*   **Optionality:** Fields across all import structs use pointers (e.g., `*string`) to distinguish between an empty value and a missing value during JSON deserialization.
*   **Discriminated Unions:** The `LineImportData` struct utilizes a `Type` field to determine which specific entity struct (e.g., `TeamImportData` vs `UserImportData`) is contained within the payload.
*   **Embedded Types:** The `Avatar` struct is embedded within `UserImportData` (and likely `BotImportData` via description) to support both file paths and raw zip data for images.

## Dependencies

*   **Internal:** `github.com/mattermost/mattermost/server/public/model` (Provides shared types like `ChannelType`, `CustomStatus`, and error models).
*   **Internal:** `github.com/mattermost/mattermost/server/public/shared/mlog` (Logging).
*   **Runtime:** `encoding/json` (Deserialization), `os` (File existence checks), `path/filepath` (Path validation).

## Persistence Note
This module defines the **schema for data ingestion**, not the database schema. While these structs map closely to the underlying entities (Teams, Channels, Users), they are designed specifically for parsing and validating bulk import files (JSONL format) before the data is transformed and persisted by the application layer.


---

## Summary

# Data Models Documentation: `server/channels/app/imports`
