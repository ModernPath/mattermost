# Data Models: server/channels/app/teams

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/teams`

---

# Data Models Documentation: `server/channels/app/teams`

This document details the data structures, entities, and persistence logic within the `server/channels/app/teams` module.

## Overview

The `teams` module provides the business logic and data management for Team entities and their memberships. It coordinates between various data stores (Team, Channel, Group) to enforce constraints such as member limits and domain-based access control.

## Entity Definitions

The module interacts with entities primarily defined in the `github.com/mattermost/mattermost/server/public/model` package. Based on the service implementation, the following entities and their attributes are explicitly handled:

### Team
The core entity representing a workspace.
- **Attributes (Explicitly Referenced):**
    - `Id`: Unique identifier for the team.
    - `InviteId`: A unique string used for team invitations. It is cleared upon team creation and regenerated when open invites are disabled via a patch.
    - `AllowedDomains`: A string or list defining which email domains are permitted to join the team.
- **Persistence:** Managed via `TeamStore`.

### TeamMember
Represents the relationship between a User and a Team.
- **Attributes (Explicitly Referenced):**
    - `TeamId`: Reference to the associated Team.
    - `UserId`: Reference to the associated User.
    - `Roles`: Explicitly mentions granting admin privileges based on email domain matches.
    - `DeleteAt`: Used for soft-deletion (membership reactivation logic is present).
- **Persistence:** Managed via `TeamStore`.

### Channel
Associated with teams during the creation workflow.
- **Default Channels:**
    - `town-square`: Always created for new teams.
    - `off-topic`: Created by default unless experimental channels are configured.
- **Persistence:** Managed via `ChannelStore`.

### Internal Data Structures
These structures are defined within the module to support operations:

| Name | Type | Description |
| :--- | :--- | :--- |
| `UpdateOptions` | `struct` | Configuration for update operations, controlling sanitization and import behavior. |
| `ServiceConfig` | `struct` | Mandatory dependencies for `TeamService` initialization (Stores, Config, License, Users, WebHub). |
| `DomainError` | `struct` | Custom error type containing a `Domain` field (string) for validation failures. |

## Relationships

Based on the code analysis, the following relationships are enforced:

- **Team to Channel (One-to-Many):** Every team is initialized with a set of default channels (`town-square` and others).
- **Team to TeamMember (One-to-Many):** A team contains multiple membership records.
- **User to TeamMember (One-to-Many):** A user can have membership records across different teams.
- **Group to Team (Many-to-Many/Syncable):** Referenced via `GroupStore` for checking admin role groups.

### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    TEAM ||--o{ TEAM_MEMBER : contains
    TEAM ||--o{ CHANNEL : initializes_with
    USER ||--o{ TEAM_MEMBER : holds
    TEAM_MEMBER {
        string team_id
        string user_id
        string roles
        int64 delete_at
    }
    TEAM {
        string id
        string invite_id
        string allowed_domains
    }
    CHANNEL {
        string team_id
        string name
    }
```

## Data Validation Rules and Constraints

The module enforces several data integrity and business rules during creation and updates:

### Membership Constraints
- **MaxMemberCountError:** Enforces a limit on the maximum number of accounts allowed in a single team (`MaxUsersPerTeam`).
- **Reactivation Logic:** When a user re-joins a team they previously left, the system checks if the current member count is within limits before re-activating the `TeamMember` record.

### Domain Restrictions
- **Email Domain Validation:** 
    - Users can only join a team if their email domain matches the team's `AllowedDomains` (AND logic).
    - **Guest Users:** Restricted by `GuestAccountsSettings.RestrictCreationToDomains`.
    - **Regular Users:** Restricted by both team-specific `AllowedDomains` and app-wide `TeamSettings.RestrictCreationToDomains`.
    - **Bot Users:** Exempt from domain validation.
- **Admin Promotion:** Users matching specific team email domains may be automatically granted admin privileges during the join workflow.

### Field Integrity
- **InviteId Management:** 
    - Must be cleared upon team creation.
    - Must be regenerated if a team's "open invites" setting is disabled via a partial update (`PatchTeam`).
- **Channel Names:** Duplicate channel names are filtered out during the initialization of default channels.

## Persistence Patterns

### Repository Pattern
The module uses a Repository Pattern through the following store interfaces:
- `ts.store` (TeamStore): Handles persistence for Teams and TeamMembers.
- `ts.channelStore`: Handles persistence for default channels.
- `ts.groupStore`: Used for querying group-related synchronization and admin roles.

### Soft Deletion
The `RemoveTeamMember` function implements a soft-delete pattern for memberships, likely by updating a timestamp (evidenced by the `JoinUserToTeam` logic which checks for existing/deleted memberships to reactivate).

### Caching and Performance
- **Indexes:** Not explicitly defined in the provided code, though the service performs lookups by `Id` and `InviteId`.
- **Caching:** No explicit caching logic (e.g., Redis or LRU) is present in the analyzed files; the service relies on direct store calls.

## Errors
The module defines specific sentinel errors for data states:
- `AcceptedDomainError`: Triggered when a user's domain is not permitted.
- `MemberCountError` / `MaxMemberCountError`: Triggered when team size limits are exceeded.
- `DomainError`: A custom struct used to provide context on which domain failed validation.


---

## Summary

# Data Models Documentation: `server/channels/app/teams`
