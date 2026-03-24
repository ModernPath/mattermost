# Interfaces: server/channels/app/slashcommands

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/slashcommands`

---

# Interfaces Documentation: Slash Commands Module

## Overview
The `server/channels/app/slashcommands` module implements the server-side logic for Mattermost slash commands. It acts as an integration layer between the user interface (chat input) and the core application logic. The module follows a **Provider Pattern**, where each command is registered as a provider that defines its trigger, metadata for autocomplete, and execution logic.

## Command Provider Interface
While the interface itself is defined in the core application layer, all files in this module implement a consistent set of methods to integrate with the command registry:

| Method | Purpose |
|:---|:---|
| `GetTrigger()` | Returns the unique string (e.g., "invite", "echo") that activates the command. |
| `GetCommand()` | Returns a `*model.Command` object containing autocomplete data, labels, and descriptions. |
| `DoCommand()` | The primary execution entry point. Processes the command arguments and returns a `*model.CommandResponse`. |
| `GetAutoCompleteListItems()` | (Optional) Implemented by providers like `RemoteProvider` and `ShareProvider` to provide dynamic autocomplete suggestions. |

## Slash Command Endpoints
The following slash commands are explicitly defined and implemented within this module:

### System & Administration
*   **`/test` (`LoadTestProvider`)**: Used for debugging and load testing. 
    *   **Sub-commands**: `setup`, `users`, `channels`, `posts`.
    *   **Constraints**: Only available if `EnableTesting` is true.
*   **`/secure-connection` (`RemoteProvider`)**: Manages secure connections to remote Mattermost clusters.
    *   **Actions**: `create`, `accept`, `remove`, `status`.
    *   **Permissions**: Requires `manage_secure_connections`.
*   **`/exportlink` (`ExportLinkProvider`)**: Generates download links for data exports.
    *   **Constraints**: Requires `PermissionManageSystem`, `EnableExportDirectDownload`, and a storage backend supporting `FileBackendWithLinkGenerator`.
*   **`/share-channel` (`ShareProvider`)**: Manages channel sharing with remote clusters.
    *   **Actions**: `share`, `unshare`, `invite`, `uninvite`, `status`.
    *   **Permissions**: Requires `manage_shared_channels`.

### Channel Management
*   **`/rename` (`RenameProvider`)**: Changes the display name of a channel.
    *   **Permissions**: Requires `ManagePublicChannelProperties` (Open) or `ManagePrivateChannelProperties` (Private).
*   **`/purpose` (`PurposeProvider`)**: Updates the channel purpose text.
    *   **Constraints**: Cannot be used on Direct (DM) or Group (GM) channels.
*   **`/join` / `/open` (`JoinProvider`)**: Allows users to join public or private channels.
    *   **Syntax**: Supports `~channel-name` prefix.
*   **`/leave` (`LeaveProvider`)**: Removes the user from the current channel.
    *   **Constraints**: Users cannot leave the default "Town Square" channel.
*   **`/remove` / `/kick` (`RemoveProvider`/`KickProvider`)**: Removes a specified user from the channel.
    *   **Permissions**: Requires member management permissions for the specific channel type.
*   **`/mute` (`MuteProvider`)**: Toggles channel notification properties between `all` and `mention`.

### Messaging & Communication
*   **`/msg` (`msgProvider`)**: Sends a direct message to a user.
    *   **Permissions**: Requires `CreateDirectChannel`.
*   **`/groupmsg` (`groupmsgProvider`)**: Initiates a group message with multiple users.
    *   **Constraints**: Enforces `ChannelGroupMinUsers` and `ChannelGroupMaxUsers`.
*   **`/echo` (`EchoProvider`)**: Repeats a message after a specified delay.
    *   **Parameters**: `[delay_in_seconds] [message]`.
    *   **Limits**: Max delay 10,000 seconds; max 100 concurrent threads system-wide.
*   **`/me` (`MeProvider`)**: Formats the message as an action (e.g., `*waves*`).
*   **`/code` (`CodeProvider`)**: Formats the input text as a code block by prepending four spaces to each line.

### User Status
*   **`/custom_status` (`CustomStatusProvider`)**: Sets or clears user status with emoji support.
    *   **Actions**: `clear` or `[emoji] [status_text]`.
*   **`/away`, `/offline`, `/dnd`**: Manages the user's presence status.

## Integration Points

### Internal Service Dependencies
The module integrates with several core subsystems:
*   **App Layer**: Invokes methods like `a.CreatePost`, `a.GetChannel`, `a.JoinChannel`, and `a.SetStatusOffline`.
*   **Remote Cluster Service**: Used by `/secure-connection` and `/share-channel` for cross-cluster communication.
*   **Shared Channel Service**: Used by `/share-channel` to synchronize channel state.
*   **File Store**: Used by `/exportlink` to generate presigned URLs via `GeneratePublicLink`.

### Data Formats (model.CommandResponse)
Commands return a structured response that determines how the client displays the result:
*   **ResponseType**: 
    *   `model.CommandResponseTypeEphemeral`: Visible only to the user who ran the command (default for errors).
    *   `model.CommandResponseTypeInChannel`: Posted to the channel for all members to see.
*   **GotoLocation**: A URL string used to redirect the user (e.g., after `/join` or `/msg`).
*   **Text**: The markdown-formatted message to be displayed.

### External Protocols
*   **WebSocket**: The `/share-channel` command triggers `ChannelUpdated` WebSocket events to notify clients of state changes.
*   **HTTP/S**: The `/exportlink` provider generates secure HTTPS URLs for direct file downloads.

## Authentication & Authorization
Authorization is enforced per-command within the `DoCommand` implementation:
1.  **Permission Checks**: Uses the application's permission system (e.g., `a.HasPermissionToChannel`).
2.  **Feature Flags**: Certain commands (like `/test` or `/exportlink`) check configuration settings (`EnableTesting`, `EnableExportDirectDownload`) before execution.
3.  **Context Validation**: Commands validate that the `TeamId` and `ChannelId` provided in the arguments are valid and that the user has access to them.

## Error Handling
Errors are returned to the user as **ephemeral messages**. The module uses localized error keys (e.g., `api.command_join.fail.app_error`) which are translated using the `i18n.TranslateFunc` provided in the command arguments. If a command is unsupported on the server (e.g., `/shortcuts`), it returns a specific "unsupported" ephemeral response.


---

## Summary

# Interfaces Documentation: Slash Commands Module
