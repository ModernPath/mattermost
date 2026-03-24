# Use Cases: server/channels/store/searchlayer

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/store/searchlayer`

---

This documentation describes the user-facing capabilities and business processes implemented in the `server/channels/store/searchlayer` module. This module acts as a decorator for the standard data access layer, ensuring that user actions—such as posting messages, uploading files, or joining channels—are synchronized with external search engines.

## Overview
From a user perspective, this module provides the logic for high-performance search and autocompletion. It ensures that when users search for content, the results are relevant, respect privacy permissions, and are available quickly via specialized search engines (like Elasticsearch), while providing a transparent fallback to the database if those engines are unavailable.

## User Roles and Personas
**Not explicitly defined in code.** The module operates on generic `UserID`, `CreatorID`, and `OwnerID` attributes, applying logic uniformly to all users based on their data access rights.

## Key User Journeys and Workflows

### 1. Searching for Messages (Posts)
Users can search for historical messages across the channels they have access to.
*   **Workflow:** When a user submits a search query, the system attempts to retrieve results from the configured search engine via `SearchPostsForUser`.
*   **Privacy Enforcement:** The system filters results to only include posts from channels where the user is a member (`searchPostsForUserByEngine`).
*   **Fallback:** If the search engine is disabled or fails, the system automatically falls back to a standard database search to ensure the user still receives results.

### 2. Searching for Files and Attachments
Users can locate files based on content or metadata.
*   **Workflow:** The `SearchFileInfoStore.Search` function allows users to find files. 
*   **Indexing Trigger:** Files become searchable once they are saved (`Save`), attached to a post (`AttachToPost`), or have their content processed (`SetContent`).
*   **Constraint:** Files are only indexed if they are associated with a specific post or a specific owner (e.g., bookmarks), preventing orphaned or temporary files from cluttering search results.

### 3. Finding Channels (Autocomplete)
Users can quickly find and join channels using partial names.
*   **Workflow:** As a user types in a channel switcher or search bar, `Autocomplete` or `AutocompleteInTeam` is triggered.
*   **Contextual Results:** The system provides channel suggestions across all teams or within a specific team, leveraging the search engine for speed.

### 4. Finding Users (Autocomplete)
Users can find other members to mention them or add them to channels.
*   **Workflow:** Using `AutocompleteUsersInChannel`, the system suggests users based on the current channel context.
*   **Permission Logic:** The system determines which users are "searchable" by the current user based on team membership and specific channel view restrictions (`getListOfAllowedChannels`).

## Business Process Flows

### Content Lifecycle & Indexing
The system maintains a synchronized search index through the following automated processes:
1.  **Creation/Update:** When a user creates a post, uploads a file, or updates their profile, the system saves the data to the database and immediately triggers an indexing event (`indexPost`, `indexFile`, `indexUser`).
2.  **Deletion:** When a user deletes a post or a file, the system removes the item from the database and simultaneously triggers a "delete" event in the search engine (`deletePostIndex`, `deleteFileIndex`).
3.  **Batch Deletion:** When a user is deleted or a channel is purged, the system performs a bulk removal of all associated content from the search index (`PermanentDeleteByUser`, `PermanentDeleteByChannel`).

### Membership Synchronization
Changes in user access are reflected in search visibility:
*   **Joining/Leaving Teams:** When a user is added to or removed from a team, the system re-indexes that user and the team's channels to update access control metadata (`SearchTeamStore.SaveMember`, `SearchTeamStore.RemoveMember`).
*   **Channel Type Changes:** If a channel is converted from Public to Private, the system triggers a bulk re-index of all posts in that channel to ensure the search engine knows the content is now restricted (`reindexChannelPosts`).

## Permission and Access Control Scenarios

| Scenario | Implementation Logic |
| :--- | :--- |
| **Private Channel Security** | Private channels are indexed with a list of member IDs. Search results only return these channels if the searching user's ID is in that list (`indexChannel`). |
| **"Burn on Read" Messages** | Posts marked as "burn on read" are explicitly excluded from the search index to maintain ephemeral security (`indexPost`). |
| **View Restrictions** | If a user has specific view restrictions, the search layer restricts user-search results to only those channels the user is permitted to see (`getListOfAllowedChannels`). |

## Edge Cases and Error Handling

*   **Search Engine Failure:** If an external search engine (e.g., Elasticsearch) is down, the system logs a warning and executes the search against the primary SQL database. This ensures the search feature remains functional, albeit potentially slower.
*   **Search Term Sanitization:** To handle common user input patterns, the system automatically removes leading `@` symbols from search terms (via `sanitizeSearchTerm`) to ensure username searches are processed correctly.
*   **Sync vs. Async Indexing:** Depending on system configuration, indexing can happen synchronously (immediate) or asynchronously (background) to balance between data consistency and user interface responsiveness (`runIndexFn`).
*   **Replica Lag Mitigation:** When indexing channels for a team, the system specifically uses a master database context to fetch members, ensuring that recent membership changes are not missed due to database replication delays.


---

## Summary

This documentation describes the user-facing capabilities and business processes implemented in the `server/channels/store/searchlayer` module. This module acts as a decorator for the standard data access layer, ensuring that user actions—such as posting messages, uploading files, or joining channels—are synchronized with external search engines.
