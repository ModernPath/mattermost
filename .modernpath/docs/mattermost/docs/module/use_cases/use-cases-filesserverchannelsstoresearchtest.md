# Use Cases: server/channels/store/searchtest

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/store/searchtest`

---

This documentation describes the user-facing search capabilities and business processes implemented in the `server/channels/store/searchtest` module. As this is a test suite for the Data Access Layer, the use cases represent the functional requirements and workflows supported by the underlying search engines (Postgres and Elasticsearch).

## Overview
The module validates the system's ability to index, retrieve, and filter data across four primary entities: **Files**, **Users**, **Channels**, and **Posts**. It ensures that search behavior remains consistent across different database backends and supports complex linguistic requirements, including multi-language support (CJK) and advanced query syntax.

## User Roles and Personas
While the module does not define a full authorization UI, the following roles are explicitly handled in the search logic:
*   **Standard User:** The default persona for searching channels, posts, and files.
*   **Guest:** Created via `createGuest` using `SystemGuestRoleId`; subject to specific visibility constraints.
*   **Bot:** Created via `createBot`; searchable as a user entity but linked to a bot record.

## Key User Journeys & Workflows

### 1. Advanced File Discovery
Users can locate files attached to messages across various conversation types and apply granular filters.
*   **Cross-Conversation Search:** Users can find files attached to posts in public channels, Direct Messages (DMs), and Group Messages (GMs).
*   **Date-Based Filtering:** Users can restrict file results to those created:
    *   Before a specific date.
    *   After a specific date.
    *   On a specific calendar day.
*   **Attribute Filtering:** Users can include or exclude files based on:
    *   File extension (e.g., `.pdf`, `.jpg`).
    *   The specific user who uploaded the file.
    *   The channel where the file was posted.
*   **Bookmark Search:** Users can search for files specifically associated with channel bookmarks.

### 2. User Autocomplete and Discovery
This workflow facilitates finding team members for mentions or channel invites.
*   **Contextual Autocomplete:** When a user types in a channel, the system returns two lists: `InChannel` (users already present) and `OutOfChannel` (users available to be added).
*   **Empty Term Retrieval:** If no search term is provided, the system returns all users in the current channel.
*   **Multi-Field Matching:** Users are discoverable via username, first name, last name, nickname, or full name.
*   **Special Character Support:** The system correctly identifies users with usernames containing dots (`.`), hyphens (`-`), or underscores (`_`).

### 3. Channel Navigation and Discovery
Users can find and join conversations using the following patterns:
*   **Name and Display Name Matching:** Search matches against both the internal URL-friendly name and the user-facing display name.
*   **Archived Channel Inclusion:** Users can optionally include archived/deleted channels in their search results.
*   **Case-Insensitive Search:** Searching for "Marketing" will match "marketing" or "MARKETING".

### 4. Content Retrieval (Post Search)
Users can search the history of messages with support for complex queries:
*   **Hashtag Search:** Specifically identifies and retrieves posts containing hashtags.
*   **Paginated Results:** Large result sets are broken down into pages for manageable viewing.
*   **Boolean Logic:** Users can combine terms using `AND` or `OR` operators to refine results.

## Business Process Flows

### Linguistic Processing and CJK Support
The system implements specific morphological analysis for Chinese, Japanese, and Korean (CJK) languages:
*   **Korean (Nori):** Supports word segmentation (e.g., matching "불다" when searching for "불") and wildcard matching.
*   **Japanese (Kuromoji):** Supports morphological analysis, such as matching conjugated verb forms (e.g., searching for the infinitive "食べる" finds the polite form "食べました").
*   **Chinese (SmartCN):** Supports wildcard matching for multi-character words (e.g., "电*" matches "电脑").

### Search Index Integrity
The system maintains a clean search index through automated cleanup processes:
*   **Post-Deletion Sync:** When a user deletes a post, the system automatically removes any associated files from the search index (`testSearchFileDeletedPost`).
*   **Postless File Exclusion:** Files that are not attached to a post are excluded from search results to prevent "orphan" file discovery.

### Search Constraint Rules
| Scenario | Logic Applied |
| :--- | :--- |
| **Wildcards** | Supported only when adjacent to text; preceding wildcards (e.g., `*term`) are not supported. |
| **Stop Words** | Common words (e.g., "the", "a") are ignored during the search process to improve relevance. |
| **Exact Phrases** | Phrases enclosed in double quotes (e.g., `"exact phrase"`) are matched literally. |
| **Stemming** | Search matches word variations (e.g., "run" matches "running"). |
| **Special Characters** | Slashes (`/`) are not treated as character separators; email addresses are searchable with or without quotes. |

## Access Control Scenarios
*   **Channel Restrictions:** Autocomplete functionality honors channel view restrictions, ensuring users cannot discover members of channels they do not have permission to see.
*   **Team Isolation:** Search can be restricted to users or channels within a specific team or performed across all teams.
*   **Inactive Users:** The system supports a toggle to include or exclude deactivated users from search results.

## Common Usage Patterns
*   **Prefix Matching:** Users often type the beginning of a name or channel (e.g., "mark") to find the full entity ("marketing").
*   **Email Search:** Searching for a full email address to find a specific user or file associated with that address.
*   **Negative Filtering:** Using terms to exclude specific results (e.g., excluding files with a certain term).


---

## Summary

This documentation describes the user-facing search capabilities and business processes implemented in the `server/channels/store/searchtest` module. As this is a test suite for the Data Access Layer, the use cases represent the functional requirements and workflows supported by the underlying search engines (Postgres and Elasticsearch).
