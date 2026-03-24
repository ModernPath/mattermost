# Use Cases: server/channels/app/teams

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/teams`

---

This document describes the user workflows and business processes implemented in the `server/channels/app/teams` module. This module serves as the core logic layer for managing team lifecycles, memberships, and access controls within the Channels subsystem.

## Overview
The `TeamService` provides the functional implementation for users to create, configure, and join teams. It enforces organizational policies such as email domain restrictions and member limits while ensuring that every team is initialized with standard communication channels.

## User Roles and Personas
Based on the implementation in `teams.go` and `utils.go`, the following roles are explicitly recognized:

*   **Regular Users:** Standard accounts subject to both team-specific and system-wide domain restrictions.
*   **Guest Users:** Accounts restricted specifically by `GuestAccountsSettings.RestrictCreationToDomains`.
*   **Bot Users:** Specialized accounts that bypass email domain validation rules.
*   **Team Admins:** Users automatically granted administrative privileges if their email matches the team's allowed domain or if they belong to a configured admin role group.

## Key User Journeys and Workflows

### 1. Team Creation and Initialization
When a user creates a new team, the system performs a sequence of automated setup tasks:
*   **Invite Management:** The system automatically clears the `InviteId` upon creation to ensure a fresh state.
*   **Default Channel Provisioning:** Every new team is automatically populated with default channels. By default, these are `town-square` and `off-topic`.
*   **Experimental Configuration:** If `ExperimentalDefaultChannels` is configured, the system replaces the standard `off-topic` channel with a custom list of channels defined in the system settings.

### 2. Joining a Team
A user's attempt to join a team triggers several validation and authorization workflows:
*   **Domain Validation:** The system checks if the user's email domain is permitted by the team's specific `AllowedDomains` and the system-wide `RestrictCreationToDomains` setting.
*   **Membership Limit Check:** The system verifies if the team has reached its `MaxUsersPerTeam` limit. This check is also performed when a user attempts to re-activate a previously deleted membership.
*   **Automatic Role Assignment:** If a user's email matches the team's restricted domain, they are automatically granted admin privileges during the join process.
*   **Membership Reactivation:** If a user previously left the team, the system handles the transition from a "deleted" state back to an active membership, subject to current capacity limits.

### 3. Team Membership Removal
When a user leaves or is removed from a team:
*   **Real-time Notification:** The system broadcasts WebSocket events to both the specific user and the team before the database update occurs.
*   **Soft Deletion:** The membership record is updated to a deleted state rather than being permanently purged, allowing for potential future re-joins.

### 4. Team Configuration Updates
Users with sufficient permissions can modify team attributes, triggering the following logic:
*   **Domain Validation:** Updates to team details are validated against app-wide domain restrictions unless the team is being processed as an import.
*   **Invite Link Regeneration:** If a user patches a team to disable "open invites," the system automatically regenerates the `InviteId` to invalidate existing invite links.

## Business Process Flows

### Email Domain Restriction Logic
The system implements a multi-layered "AND" logic for domain validation:
1.  **Normalization:** Domain strings (e.g., `example.com, @mattermost.com`) are parsed and cleaned.
2.  **Constraint Matching:** A user's email must match **all** provided domain restrictions to be permitted.
3.  **Role-Based Filtering:**
    *   **Bots:** Always allowed.
    *   **Guests:** Filtered by guest-specific domain settings.
    *   **Regular Users:** Filtered by both team-level and system-level domain settings.

### Default Channel Selection
The names of channels created during team initialization are determined by the following logic:
*   `town-square` is mandatory and always included.
*   If `ExperimentalDefaultChannels` is empty: `off-topic` is added.
*   If `ExperimentalDefaultChannels` contains values: Those specific channel names are used instead of `off-topic`.
*   The system filters out any duplicate names before creation.

## Edge Cases and Error Handling
The module implements specific error paths for business rule violations:

| Error Scenario | Technical Identifier | User Impact |
| :--- | :--- | :--- |
| Domain mismatch | `AcceptedDomainError` / `DomainError` | User is prevented from joining or creating a team because their email domain is not authorized. |
| Team is full | `MemberCountError` / `MaxMemberCountError` | User cannot join or be added because the team has reached its maximum allowed members. |
| Invalid team domains | `checkValidDomains` | Admin is prevented from setting team-specific domains that violate system-wide policies. |
| Duplicate Team | `TestCreateTeam` logic | Prevented from creating a team with identifiers that already exist in the system. |

## Permission and Access Control Scenarios
*   **Admin Group Sync:** The system checks `userIsInAdminRoleGroup` to determine if a user should have administrative rights based on external group synchronization.
*   **Import Bypass:** The `UpdateOptions` struct allows the system to skip standard validation and sanitization checks when teams are being created or updated via data import processes.


---

## Summary

This document describes the user workflows and business processes implemented in the `server/channels/app/teams` module. This module serves as the core logic layer for managing team lifecycles, memberships, and access controls within the Channels subsystem.
