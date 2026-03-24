# Data Models: e2e-tests/playwright/lib/src/ui/components/channels

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright/lib/src/ui/components/channels`

---

# Data Models Documentation: Channels UI Components

This document details the data structures, entity definitions, and validation rules explicitly defined within the `e2e-tests/playwright/lib/src/ui/components/channels` module. This module primarily consists of Page Object Models (POMs) that reflect the underlying data schemas of the Mattermost Channels subsystem.

## Overview
The module defines the structural representation of core entities such as **Posts**, **Channels**, **Teams**, and **User Profiles** as they appear in the user interface. While these files are for E2E testing, they encapsulate the attributes, relationships, and constraints of the system's data models.

## Entity Definitions

### 1. Post (Message)
Represented across `ChannelsPost`, `DraftPost`, and `ScheduledPost`.
- **Attributes**:
    - `id`: A unique string identifier (extracted from the DOM `id` attribute).
    - `message`: The text content of the post.
    - `profileImage`: Associated with a specific `username`.
    - `priority`: Can be "Standard" or include a specific priority label (`post-priority-label`).
    - `status`: States include Regular, Deleted (`(message deleted)` text), Edited (indicated by an icon), or Quarantined/Flagged for review.
    - `attachments`: A collection of files associated with the post.
- **Relationships**:
    - **Thread**: A post may have a `ThreadFooter` and associated replies.
    - **Menu**: A post is associated with a `PostMenu` or `PostDotMenu` containing actions (Pin, Edit, Delete, etc.).

### 2. Scheduled Post / Draft
Defined in `ScheduledDraftModal`, `ScheduleMessageModal`, and `DraftPost`.
- **Attributes**:
    - `scheduledDate`: Formatted string (e.g., "May 05").
    - `scheduledTime`: String representing the delivery time.
    - `daySuffix`: Ordinal indicators (st, nd, rd, th) calculated based on the day of the month.
- **Business Logic/Constraints**:
    - **Timezone**: Scheduling logic must account for Pacific Daylight Time (UTC-07:00).
    - **Date Calculation**: Logic handles month navigation if the target date is outside the current calendar view.

### 3. Channel
Defined in `NewChannelModal`, `BrowseChannelsModal`, and `ChannelSettingsModal`.
- **Attributes**:
    - `displayName`: The human-readable name of the channel.
    - `purpose`: A string describing the channel's intent.
    - `headerTitle`: The title displayed in the `ChannelsHeader`.
    - `url`: The unique slug for the channel.
    - `privacy`: Enum or string: `Public` or `Private`.
    - `banner`: 
        - `enabled`: Boolean.
        - `text`: String content of the banner.
        - `backgroundColor`: Hex code (stored/verified without the `#` prefix).
    - `autoTranslation`: Boolean toggle.

### 4. Team
Defined in `CreateTeamForm` and `TeamSettingsModal`.
- **Attributes**:
    - `displayName`: The name of the team.
    - `teamURL`: The unique URL identifier for the team.
    - `description`: Textual description of the team.
    - `icon`: Can be an uploaded image or generated from team initials.
    - `allowedDomains`: A list of strings representing restricted email domains.
    - `openInvite`: Boolean indicating if anyone can join.
    - `inviteId`: A unique string for team invitations.

### 5. User Profile
Defined in `ProfileModal` and `UserProfilePopover`.
- **Attributes**:
    - `profileSettings`: Nested data structure for user-specific preferences.
    - `securitySettings`: Nested data structure for credentials and security.

## Data Validation Rules

The following validation rules are explicitly enforced by the UI components (and thus reflect the data model's constraints):

| Entity | Field | Rule | Location |
| :--- | :--- | :--- | :--- |
| **Post** | Removal | A post must contain the text `(message deleted)` before it can be removed via the UI. | `post.ts` |
| **Post** | Creation | Messages cannot be sent if the input value is empty. | `post_create.ts` |
| **Post** | Flagging | A comment is required to flag/quarantine a post for review. | `flag_post_confirmation_dialog.ts` |
| **Post** | Flagging | Cannot flag a post that is already quarantined or was previously retained. | `flag_post_confirmation_dialog.ts` |
| **Channel** | Banner Color | Background color input value is validated without the `#` prefix. | `configuration_settings.ts` |
| **Schedule** | Date | Single-digit days must be prefixed with a zero (e.g., '05'). | `schedule_message_modal.ts` |
| **Schedule** | Day Suffix | Days 11, 12, and 13 always use the 'th' suffix. | `schedule_message_modal.ts` |

## Relationships (ERD Simplified)

Based on the composition of the Page Objects:

```mermaid
erDiagram
    TEAM ||--o{ CHANNEL : contains
    CHANNEL ||--o{ POST : contains
    POST ||--o{ ATTACHMENT : has
    POST ||--o| THREAD : initiates
    POST ||--o| PRIORITY : has
    USER ||--o{ POST : creates
    TEAM ||--o{ USER : invites
```

## Data Types and Constraints

- **Post ID**: String (extracted from DOM attributes).
- **Boolean Flags**: Used for `openInvite`, `banner.enabled`, `autoTranslation`.
- **Enums**: 
    - `Channel Privacy`: Public, Private.
    - `Post Priority`: Standard, Urgent, Important (implied by menu options).
- **Lists**: 
    - `allowedDomains`: Array of strings.
    - `attachments`: Array of file objects.

## Caching and Persistence
Not determined from available code. The provided data focuses on UI state representation and interaction logic rather than persistence layers or caching strategies.


---

## Summary

# Data Models Documentation: Channels UI Components
