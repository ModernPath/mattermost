# Data Models: e2e-tests/playwright/lib/src/ui/pages

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright/lib/src/ui/pages`

---

# Data Models Documentation

## Module Overview
**Module Path:** `e2e-tests/playwright/lib/src/ui/pages`
**Module Type:** E2E Testing (Page Object Model)
**Persistence:** None (UI Interaction Layer)

This module does not define database schemas, migrations, or persistent entity relationships. Instead, it defines **Page Object Models (POM)** and **Component Objects** that act as data structures for interacting with and extracting data from the User Interface (DOM). The "data models" in this context represent the state of UI elements and the specific component types returned by page interactions.

---

## Key Data Structures

The following data structures are explicitly referenced as return types or component abstractions within the module.

### 1. Component Objects
These structures represent specific UI entities (e.g., posts, drafts) and are returned by Page Object methods to allow further interaction or verification.

| Structure Name | Source Files | Description | Accessor Methods |
| :--- | :--- | :--- | :--- |
| **`ChannelsPost`** | `channels.ts`, `threads.ts` | Represents a standard post or message in the channels or threads view. | `ChannelsPage.getLastPost()`<br>`ThreadsPage.getLastPost()` |
| **`components.ScheduledPost`** | `scheduled_posts.ts` | Represents a scheduled message within the scheduled posts view. | `ScheduledPostsPage.getLastPost()`<br>`ScheduledPostsPage.getNthPost()` |
| **`components.DraftPost`** | `drafts.ts` | Represents a draft message within the drafts view. | `DraftsPage.getLastPost()` |

> **Note:** The internal fields and properties of the `ChannelsPost`, `components.ScheduledPost`, and `components.DraftPost` classes are not explicitly defined in the provided file analysis data. Only their existence as return types is confirmed.

### 2. Registry Structure
**File:** `index.ts`

| Structure Name | Type | Description |
| :--- | :--- | :--- |
| **`pages`** | `Map` | A constant object mapping string keys (e.g., `'channels'`, `'login'`) to Page Object class constructors. This acts as a central registry for dynamic page instantiation. |

---

## Extracted Data Attributes

The module defines methods to extract specific primitive data types from the DOM. These attributes represent the "data" layer of the UI testing suite.

### Post Identification
*   **Post ID**
    *   **Type:** `string` (extracted from `data-postid` attribute)
    *   **Source:** `ScheduledPostsPage.getLastPostID()`
    *   **Usage:** Used in `ContentReviewPage.setReportCardByPostID(postId)` to target specific report cards.

### Counts and Metrics
*   **Badge Count**
    *   **Type:** `string | null`
    *   **Source:** `ScheduledPostsPage.getBadgeCountOnTab()`, `DraftsPage.getBadgeCountOnTab()`
    *   **Description:** Represents the numerical count displayed on a UI tab (e.g., number of scheduled posts or drafts).

### Content Review Data
**Source:** `content_review_dm.ts`
The following data attributes are extracted as strings from the Content Review interface:
*   **Status:** The current state of the flagged post (e.g., "Flagged").
*   **Reason:** The justification for the flag.
*   **User:** The username associated with the post.
*   **Team:** The team name associated with the post.
*   **Channel:** The channel name associated with the post.
*   **Message:** The text content of the flagged post.

---

## Relationships & Composition

While this module does not define database relationships, it utilizes **Composition** to structure UI data access.

*   **Page-to-Component Relationship:**
    *   `ChannelsPage` returns `ChannelsPost` objects.
    *   `ScheduledPostsPage` returns `components.ScheduledPost` objects.
    *   `DraftsPage` returns `components.DraftPost` objects.
*   **Aggregation:**
    *   `index.ts` aggregates all Page Objects into the `pages` map structure.

---

## Constraints & Validations

*   **Post ID Requirement:** In `ContentReviewPage`, a report card must be explicitly set via `setReportCardByPostID` before actions (like `openViewDetails` or `clickKeepMessage`) can be performed. This is enforced by a private `ensureReportCardSet` method which throws an error if the ID is not set.
*   **Slug Routing:** In `ChannelsPage`, routing logic differentiates between standard channels (using `/channels`) and group messages (using `/messages`) based on the slug structure.

---

## Exclusions
*   **Database Schemas:** None present in the provided data.
*   **API Contracts:** No JSON request/response schemas are defined in these files (only UI interactions).
*   **Entity Relationships:** No `hasMany`, `belongsTo`, or foreign key definitions exist in this UI module.


---

## Summary

# Data Models Documentation
