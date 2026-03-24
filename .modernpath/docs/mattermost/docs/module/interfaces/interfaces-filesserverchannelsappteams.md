# Interfaces: server/channels/app/teams

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/teams`

---

This document describes the interfaces, integration points, and communication protocols for the `teams` module within the Channels Core subsystem. This module functions primarily as a **Service Layer**, providing an internal API for team lifecycle management and membership operations.

## Overview
The `teams` module exposes the `TeamService` to manage teams, default channels, and user memberships. It integrates with data stores, configuration systems, and a WebSocket hub to broadcast state changes.

## Internal Service API
While this module does not define HTTP routes directly, it provides a public Go interface used by other parts of the system (such as controllers or external plugins).

### Key Service Methods (`TeamService`)
Located in `server/channels/app/teams/teams.go`:

| Method | Purpose | Key Constraints |
| :--- | :--- | :--- |
| `CreateTeam` | Initializes a new team and default channels. | Clears `InviteId` on creation; creates "Town Square" and "Off-Topic" by default. |
| `UpdateTeam` | Modifies team attributes. | Validates allowed domains unless flagged as an import. |
| `PatchTeam` | Applies partial updates. | Regenerates `InviteId` if open invites are disabled. |
| `JoinUserToTeam` | Adds a user to a team. | Subject to `MaxUsersPerTeam` and email domain restrictions. |
| `RemoveTeamMember` | Soft-deletes a membership. | Broadcasts WebSocket events before database updates. |
| `GetTeam` / `GetTeams` | Retrieves team data. | Fetches by ID or slice of IDs. |

## Integration Points & Dependencies

### Required Interfaces (`service.go`)
The `TeamService` requires the following interfaces to be satisfied upon initialization via `ServiceConfig`:

*   **`Users` Interface**:
    *   `GetUser(userID string) (*model.User, error)`: Used to retrieve user details for membership validation.
*   **`WebHub` Interface**:
    *   `Publish(event *model.WebSocketEvent)`: Used to broadcast real-time updates to connected clients.

### External Subsystem Dependencies
The module integrates with the following internal components:
*   **Data Stores**: `TeamStore`, `ChannelStore`, and `GroupStore` for persistence.
*   **Configuration**: Accesses `TeamSettings` (e.g., `RestrictCreationToDomains`) and `GuestAccountsSettings`.
*   **License**: Integrates with the license service to check for enterprise features.

## Protocols & Real-time Communication

### WebSocket Events
The module utilizes an **Observer Pattern** via the `WebHub` interface.
*   **Trigger**: `RemoveTeamMember` explicitly triggers WebSocket events.
*   **Target**: Events are published to both the specific user being removed and the team as a whole.
*   **Timing**: Events are sent *prior* to the database update to ensure state synchronization during the transition.

### Event System (PubSub)
The `RemoveTeamMember` function is documented to have side effects involving `pubsub`, facilitating internal communication across server nodes or components regarding membership changes.

## Data Structures & Formats

### Configuration Objects
*   **`UpdateOptions`**: A struct used in `UpdateTeam` to control:
    *   Sanitization of input.
    *   Whether to skip business rule checks (used for data imports).

### Error Formats (`errors.go`)
The module uses specific error types to communicate business rule violations to callers:
*   **`DomainError`**: A custom struct containing a `Domain` field, used when a user's email domain does not match team or system restrictions.
*   **Sentinel Errors**:
    *   `AcceptedDomainError`: Signifies the user's domain is not permitted for the team.
    *   `MemberCountError` / `MaxMemberCountError`: Signifies the team has reached its maximum allowed occupancy.

## Business Logic & Validation Rules
These rules define the "contract" for interacting with the team interfaces:

1.  **Email Domain Validation**:
    *   **Bots**: Always bypass domain restrictions (`IsTeamEmailAllowed`).
    *   **Guests**: Restricted by `GuestAccountsSettings.RestrictCreationToDomains`.
    *   **Regular Users**: Must satisfy both team-specific `AllowedDomains` and global `TeamSettings.RestrictCreationToDomains`.
    *   **Logic**: Uses an "AND" logic—emails must match *all* provided domain restrictions.
2.  **Default Channels**:
    *   Every team is initialized with `town-square`.
    *   If `ExperimentalDefaultChannels` is empty, `off-topic` is created. Otherwise, the experimental list is used.
3.  **Membership Limits**:
    *   Re-activating a deleted membership is subject to the `MaxUsersPerTeam` constraint.

## API Versioning & Rate Limiting
Not determined from available code. The provided files focus on the service layer and do not explicitly define versioning strategies or rate-limiting logic.


---

## Summary

This document describes the interfaces, integration points, and communication protocols for the `teams` module within the Channels Core subsystem. This module functions primarily as a **Service Layer**, providing an internal API for team lifecycle management and membership operations.
