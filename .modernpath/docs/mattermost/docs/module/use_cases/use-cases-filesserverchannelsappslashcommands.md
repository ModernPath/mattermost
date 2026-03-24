# Use Cases: server/channels/app/slashcommands

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/slashcommands`

---

# Use Cases Documentation: Channels Slash Commands Module

## Overview
The `server/channels/app/slashcommands` module provides the server-side implementation for various slash commands that allow users to interact with the Mattermost platform through the message input interface. These commands facilitate channel management, user interactions, status updates, and administrative utilities.

## User Roles and Personas

*   **System Administrator**: Authorized to perform high-level system tasks such as generating data export links (`/exportlink`), managing secure connections to remote clusters (`/secure-connection`), and running load tests (`/test`).
*   **Regular User**: Standard user capable of managing their own channel memberships, updating their status, and interacting with other users via messaging commands.
*   **Guest User**: A restricted user role with specific workflows for leaving channels and limitations on who they can message via direct message commands.

## Key User Journeys and Workflows

### Channel Membership & Navigation
*   **Joining a Channel**: Users can join public or private channels (with permission) using `/join` or `/open`. The system validates the channel name (supporting the `~` prefix) and redirects the user to the channel upon success.
*   **Leaving a Channel**: Users depart from a channel using `/leave`.
    *   *Constraint*: Users are prevented from leaving the default "Town Square" channel.
    *   *Redirection*: Regular users are redirected to the default channel, while guests are redirected to their first available channel or the team root.
*   **Muting/Unmuting**: Users toggle notifications for a specific channel using `/mute`. The system protects against "channel enumeration" by returning generic errors if a user attempts to mute a channel they do not belong to.

### Channel Administration
*   **Renaming Channels**: Authorized users change a channel's display name via `/rename`, subject to length constraints (min/max length).
*   **Updating Channel Purpose**: Users modify the descriptive purpose of a channel using `/purpose`.
*   **Updating Channel Header**: Users update the text displayed in the channel header via `/header`.

### User Interaction & Messaging
*   **Direct Messaging**: Users initiate private conversations using `/msg <username> <message>`.
    *   *Guest Restriction*: Guests can only message users with whom they share a channel or team.
*   **Group Messaging**: Users start multi-user conversations using `/groupmsg <user1, user2...> <message>`. The system automatically converts 2-user requests to a standard DM and enforces min/max user limits for group chats.
*   **Inviting Users**: Users add others to a channel using `/invite <@user or group>`. This supports inviting individual users via mentions or entire groups.
*   **Removing/Kicking Users**: Authorized users remove members from a channel using `/remove` or `/kick`.

### Status & Presence Management
*   **Standard Status Updates**: Users manually set their presence to `/away`, `/offline`, or `/dnd` (Do Not Disturb).
*   **Custom Status**: Users set a status containing both an emoji and text using `/custom_status`. The system supports colon-syntax (e.g., `:smile:`) and Unicode emojis with skin tone modifiers.

### Secure Federation & External Sharing
*   **Secure Connections**: Administrators manage encrypted connections to remote Mattermost clusters using `/secure-connection`.
    *   *Actions*: Create invitations, accept remote invitations, and view connection status.
*   **Channel Sharing**: Users manage shared channels with remote clusters via `/share-channel`.
    *   *Actions*: Share/unshare channels and invite/uninvite specific remote clusters.

## Business Process Flows

### User Invitation Process (`command_invite.go`)
1.  **Input Parsing**: The system extracts target users (mentions) and target channels from the command string.
2.  **Permission Validation**: Checks if the inviter has `ManagePublicChannelMembers` or `ManagePrivateChannelMembers` permissions.
3.  **Constraint Verification**: Ensures target users are part of the team and not already in the channel.
4.  **Execution**: Adds valid users to the channel.
5.  **Feedback**: Aggregates success and error messages into a single ephemeral response for the inviter.

### Data Export Link Generation (`command_exportlink.go`)
1.  **Permission Check**: Verifies the user has `PermissionManageSystem`.
2.  **Feature Validation**: Checks if `EnableExportDirectDownload` is active and the storage backend supports link generation.
3.  **File Resolution**: Locates the "latest" export zip file or a specific file ID.
4.  **Link Generation**: Produces a secure, presigned URL for the administrator to download the export.

### Load Testing & Debugging (`command_loadtest.go`)
1.  **Environment Check**: Only executes if `EnableTesting` is true in the system configuration.
2.  **Sub-command Dispatch**: Routes to specific handlers for `setup`, `users`, `channels`, or `posts`.
3.  **Bulk Generation**: Creates synthetic data (teams, users, channels, posts) with optional "fuzz" text to simulate system load.

## Permission and Access Control Scenarios

| Command | Required Permission / Condition |
| :--- | :--- |
| `/rename` (Public) | `ManagePublicChannelProperties` |
| `/rename` (Private) | `ManagePrivateChannelProperties` |
| `/remove` / `/kick` | `ManagePublicChannelMembers` or `ManagePrivateChannelMembers` |
| `/secure-connection`| `manage_secure_connections` |
| `/exportlink` | `PermissionManageSystem` |
| `/join` (Private) | `ReadChannel` |
| `/join` (Public) | `JoinPublicChannels` |
| `/share-channel` | `manage_shared_channels` |

## Edge Cases and Error Handling

*   **Channel Enumeration Protection**: In `/mute`, the system returns a generic error if the channel does not exist or the user isn't a member, preventing users from "guessing" private channel names.
*   **Resource Exhaustion Prevention**: The `/echo` command uses a semaphore to limit concurrent delayed posts to 100 threads.
*   **Input Validation**:
    *   `/rename` and `/purpose` fail if the input is empty or exceeds maximum character limits.
    *   `/echo` limits delays to a maximum of 10,000 seconds.
*   **Client-Side Placeholders**: Commands like `/shortcuts` are defined on the server to return an "unsupported" error if they accidentally reach the server, as they are intended for client-side execution.
*   **Formatting Utilities**: The `/code` command automatically indents every line of the provided message with four spaces to force code-block formatting.
*   **Action Messages**: The `/me` command transforms text into an italicized action message (e.g., `/me laughs` becomes `*laughs*`).


---

## Summary

# Use Cases Documentation: Channels Slash Commands Module
