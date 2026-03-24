# Data Models: server/channels/app/slashcommands

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/slashcommands`

---

# Data Models Documentation: server/channels/app/slashcommands

## Overview
The `server/channels/app/slashcommands` module implements the server-side logic and data structures for Mattermost slash commands. From a data perspective, this module acts as a transformation layer that parses user input (strings) into structured updates for core entities such as **Channels**, **Users**, **Posts**, **Teams**, and **Remote Clusters**. It also provides specialized data structures for automated test environment generation and command-specific state management.

## Key Data Structures

### Command Providers
The module follows a provider pattern where each slash command is represented by a struct. These structs primarily hold logic but define the interface for command metadata and execution.

| Provider Struct | Associated Command | Primary Data Interaction |
| :--- | :--- | :--- |
| `LoadTestProvider` | `/test` | Bulk creation of Teams, Users, Channels, and Posts. |
| `RemoteProvider` | `/secure-connection` | Management of `RemoteCluster` entities. |
| `RenameProvider` | `/rename` | Updates `Channel.DisplayName`. |
| `EchoProvider` | `/echo` | Creates `Post` entities with delayed execution. |
| `RemoveProvider` / `KickProvider` | `/remove`, `/kick` | Modifies `ChannelMember` status/membership. |
| `groupmsgProvider` | `/groupmsg` | Creates or retrieves Group Message (GM) channels. |
| `ShareProvider` | `/share-channel` | Manages `SharedChannel` and `RemoteCluster` associations. |
| `ExportLinkProvider` | `/exportlink` | Generates presigned URLs for export files. |
| `LeaveProvider` | `/leave` | Removes `ChannelMember` records. |
| `PurposeProvider` | `/purpose` | Updates `Channel.Purpose`. |
| `CustomStatusProvider` | `/custom_status` | Updates `model.CustomStatus` for a User. |
| `msgProvider` | `/msg` | Creates or retrieves Direct Message (DM) channels. |
| `JoinProvider` / `OpenProvider` | `/join`, `/open` | Creates `ChannelMember` records. |

### Automated Testing & Data Generation Structures
These structures are used to programmatically build complex data environments for testing.

#### `TestEnvironment`
- **Fields:**
    - `Teams`: A slice of `model.Team` pointers.
    - `TeamEnvironments`: A slice of `TeamEnvironment` structs.

#### `TeamEnvironment`
- **Fields:**
    - `Users`: A slice of `model.User` pointers.
    - `Channels`: A slice of `model.Channel` pointers.

#### `AutoUserCreator`
Used for generating synthetic user data.
- **Configurable Properties:** Email format, name format, join time.
- **Persistence:** Creates `model.User` records, verifies emails, and establishes `Team` memberships.

#### `AutoPostCreator`
Used for generating synthetic post data.
- **Fields:**
    - `Fuzzy`: Boolean for randomized text.
    - `TextLength`: Range for message size.
    - `HasImage`: Boolean flag for attachments.
    - `CreateTime`: Specific timestamp for ordering.
    - `UsersToPostFrom`: Pool of User IDs for author randomization.

### Command-Specific Types

#### `UserError` (Enum)
Defined in `command_invite.go` to categorize invitation failures:
- `NoError`
- `UserInChannel`
- `UserNotInTeam`
- (Other error states used for response aggregation)

#### `echoSem` (Semaphore)
A global buffered channel (`chan bool`) used in `command_echo.go` to limit concurrent asynchronous echo operations to 100.

## Entity Relationships

Based on the command logic, the following relationships are managed and persisted:

- **User ↔ Channel:** Managed via `/invite`, `/join`, `/leave`, `/remove`, and `/kick`.
- **User ↔ Status:** Managed via `/away`, `/offline`, `/dnd`, and `/custom_status`.
- **Channel ↔ Remote Cluster:** Managed via `/share-channel` and `/secure-connection` through the `SharedChannel` and `RemoteCluster` entities.
- **User ↔ Team:** Managed via `AutoUserCreator` and `LoadTestProvider`.

### Mermaid ERD (Command-Driven Data Flow)

```mermaid
erDiagram
    USER ||--o{ CHANNEL_MEMBER : "belongs to"
    CHANNEL ||--o{ CHANNEL_MEMBER : "contains"
    USER ||--o{ POST : "authors"
    CHANNEL ||--o{ POST : "contains"
    TEAM ||--o{ CHANNEL : "owns"
    TEAM ||--o{ TEAM_MEMBER : "contains"
    USER ||--o{ TEAM_MEMBER : "belongs to"
    CHANNEL ||--o{ SHARED_CHANNEL : "can be"
    SHARED_CHANNEL }o--|| REMOTE_CLUSTER : "shared with"
    USER ||--o| CUSTOM_STATUS : "has"
```

## Data Validation Rules

The module enforces several constraints before persisting data:

### Channel Constraints
- **Rename/Purpose:**
    - `ChannelNameMinLength` and `ChannelNameMaxLength` are enforced.
    - Purpose text must not exceed system maximum rune length.
    - Direct (DM) and Group (GM) channels cannot be renamed or have purposes modified via commands.
- **Group Messages:**
    - Minimum users: `model.ChannelGroupMinUsers`.
    - Maximum users: `model.ChannelGroupMaxUsers`.

### Command Execution Constraints
- **Echo Command:**
    - Maximum delay: 10,000 seconds.
    - Concurrent threads: 100 (via `echoSem`).
- **Export Link:**
    - Target files must end with `_export.zip`.
- **Join Command:**
    - Supports optional `~` prefix for channel names.

### User & Team Constraints
- **Load Testing:**
    - Commands only execute if `EnableTesting` is `true` in the configuration.
- **Invitations:**
    - Users cannot be invited to DM channels.
    - Users must be part of the Team to be invited to a Channel within that Team.
    - Deactivated users (`DeleteAt != 0`) cannot be invited.

## Persistence Patterns

1.  **Direct Store Interaction:** Commands like `LoadTestProvider` and `AutoUserCreator` interact with the `channels/store` layer to bypass standard API constraints for bulk data generation.
2.  **Application Layer Delegation:** Most commands (e.g., `/rename`, `/purpose`, `/join`) use the `app.App` layer to apply patches to entities, ensuring that hooks (like WebSocket notifications) are triggered.
3.  **Ephemeral Responses:** Many commands return `model.CommandResponse` with `ResponseTypeEphemeral`, meaning the result of the data operation is only visible to the executing user and is not persisted as a post in the database.
4.  **Asynchronous Persistence:** The `/echo` command uses a background goroutine and the application's scheduler to persist a `Post` after a delay.


---

## Summary

# Data Models Documentation: server/channels/app/slashcommands
