# Code Structure: e2e-tests/playwright/lib/src/ui/pages

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/ui/pages`

---

# Code Structure Documentation: `e2e-tests/playwright/lib/src/ui/pages`

## Overview
This module implements the **Page Object Model (POM)** pattern for End-to-End (E2E) testing using Playwright. It consists of a collection of TypeScript classes that abstract the UI structure of the application, providing a structured API for test automation. The module serves as an interface layer between test scripts and the application's DOM, encapsulating locators, navigation logic, and interaction workflows.

The module acts as a core component of the E2E testing subsystem, with a primary focus on code organization through class-based abstractions for specific views (e.g., Channels, Signup, System Console).

## Directory Structure
The module is organized as a flat directory of TypeScript files, with one `index.ts` file acting as a barrel aggregator.

```
e2e-tests/playwright/lib/src/ui/pages/
├── channels.ts
├── content_review_dm.ts
├── drafts.ts
├── index.ts
├── landing_login.ts
├── login.ts (Referenced in index.ts, but not detailed in analysis data)
├── reset_password.ts
├── scheduled_posts.ts
├── signup.ts
├── system_console.ts
└── threads.ts
```

## Module Organization and Naming Conventions

### File and Class Naming
*   **Files:** Named using `snake_case` corresponding to the specific view or feature they represent (e.g., `scheduled_posts.ts`, `content_review_dm.ts`).
*   **Classes:** Named using `PascalCase`, typically appending `Page` to the feature name (e.g., `ScheduledPostsPage`, `ChannelsPage`).
*   **Entry Point:** The `index.ts` file aggregates all page classes for centralized import.

### Architectural Patterns
*   **Page Object Model (POM):** Every file in this module (except `index.ts`) implements this pattern. Classes encapsulate page state and behavior.
*   **Composition:** Several pages compose child components from `@/ui/components` to handle specific UI regions (e.g., `ChannelsPage` composes modals and sidebars; `SystemConsolePage` composes section-specific components).
*   **Facade:** The `ChannelsPage` class acts as a high-level orchestrator, aggregating numerous child components to provide a simplified API for complex workflows.
*   **Barrel Pattern:** The `index.ts` file exports all page classes and provides a `pages` object map for dynamic lookup.

## Key Components and Responsibilities

| Class Name | File | Responsibility | Complexity |
| :--- | :--- | :--- | :--- |
| **`ChannelsPage`** | `channels.ts` | Central orchestrator for the main interface. Manages navigation, message posting, thread replies, and coordinates interactions between GlobalHeader, Sidebars, and various Modals (Settings, Team Settings, Create Channel). | High |
| **`SystemConsolePage`** | `system_console.ts` | Abstraction for the System Console UI. Aggregates sub-components for sections like User Management, Site Configuration, and Reporting. Handles navigation to `/admin_console`. | Low |
| **`ContentReviewPage`** | `content_review_dm.ts` | Encapsulates the Data Spillage/Content Review workflow. Manages locating report cards by Post ID, viewing details, and handling confirmation modals for keeping/removing messages. | Medium |
| **`ScheduledPostsPage`** | `scheduled_posts.ts` | Models the Scheduled Posts UI. Provides access to scheduled posts, badge counts, and workflows for rescheduling messages via modals. | Medium |
| **`SignupPage`** | `signup.ts` | Handles the user registration interface. Manages form inputs for email, username, password, and executes the account creation workflow. | Low |
| **`DraftsPage`** | `drafts.ts` | Abstraction for the user-specific Drafts UI. Handles navigation to drafts, verification of the active tab, and retrieval of draft posts. | Low |
| **`ThreadsPage`** | `threads.ts` | Interface for the Threads view. Manages navigation and verification of thread selection states in the right-hand side view. | Low |
| **`ResetPasswordPage`** | `reset_password.ts` | Manages the password reset interface. Handles form submission for email input and waits for navigation events. | Low |
| **`LandingLoginPage`** | `landing_login.ts` | Models the landing/login screen. Adapts visibility assertions based on an `isMobile` context flag to verify correct view options (App vs. Desktop vs. Browser). | Low |

### Aggregator Component
*   **`pages` object (in `index.ts`):** A constant map associating string keys (e.g., `'Channels'`, `'Signup'`) with their respective Page Object class constructors.

## Dependency Graph

### External Dependencies
*   **`@playwright/test`**: Used by all page files for runtime primitives (`Page`, `Locator`, `expect`) and test utilities.
*   **`async-wait-until`**: Used specifically by `channels.ts` for polling conditions (e.g., waiting for a reply to appear).

### Internal Dependencies
The module relies heavily on internal UI components and utilities:

*   **`@/ui/components`**: Imported by most page files to compose specific UI elements (e.g., `ChannelsPost`, `ScheduledPost`, `DraftPost`, `MainHeader`, `Footer`).
*   **`@/ui/components/system_console/...`**: Specifically imported by `system_console.ts` to compose sections like `navbar`, `sidebar`, and various configuration sections (e.g., `about/edition_and_license`, `user_management/users`).
*   **`@/util`**: Imported by `channels.ts` and `content_review_dm.ts` for utility functions.

### Dependency Diagram
```mermaid
graph TD
    subgraph "External Libraries"
        PW["@playwright/test"]
        AWU["async-wait-until"]
    end

    subgraph "Internal Modules"
        COMP["@/ui/components"]
        UTIL["@/util"]
        SYSCOMP["@/ui/components/system_console/..."]
    end

    subgraph "pages Module"
        INDEX["index.ts (Aggregator)"]
        CH["channels.ts"]
        SP["scheduled_posts.ts"]
        CR["content_review_dm.ts"]
        SU["signup.ts"]
        DR["drafts.ts"]
        TH["threads.ts"]
        SC["system_console.ts"]
        RP["reset_password.ts"]
        LL["landing_login.ts"]
    end

    %% Dependencies
    CH --> PW
    CH --> AWU
    CH --> COMP
    CH --> UTIL

    SP --> PW
    SP --> COMP

    CR --> PW
    CR --> UTIL

    SU --> PW
    SU --> COMP
    SU --> UTIL

    DR --> PW
    DR --> COMP

    TH --> PW
    TH --> COMP

    SC --> PW
    SC --> SYSCOMP

    RP --> PW
    RP --> COMP

    LL --> PW

    %% Aggregation
    INDEX --> CH
    INDEX --> SP
    INDEX --> CR
    INDEX --> SU
    INDEX --> DR
    INDEX --> TH
    INDEX --> SC
    INDEX --> RP
    INDEX --> LL
```

## Code Patterns and Implementation Details

### Standard Page Object Structure
Most classes (`SignupPage`, `ResetPasswordPage`, `DraftsPage`, etc.) follow a consistent implementation pattern:
1.  **Constructor:** Accepts a Playwright `Page` object. Initializes locators for UI elements and instantiates child components.
2.  **Navigation (`goto`):** A method to navigate the browser to the specific URL endpoint for that page.
3.  **Verification (`toBeVisible`):** A method using `expect` to assert that critical page elements are present and visible, often waiting for network idle or specific DOM states.

### Complex Orchestration (ChannelsPage)
The `ChannelsPage` deviates from the simple pattern by acting as a **Facade**.
*   It aggregates numerous child components (e.g., `InvitePeopleModal`, `MembersInvitedModal`, `TeamSettingsModal`).
*   It provides high-level workflow methods like `newChannel` (which combines opening a modal, filling data, and submitting) and `replyToLastPost` (which handles opening threads, posting, and waiting for UI updates).

### State Management (ContentReviewPage)
The `ContentReviewPage` demonstrates internal state management within a Page Object:
*   It uses a private method `ensureReportCardSet` to validate that a target report card has been selected via `setReportCardByPostID` before allowing actions like `clickKeepMessage` or `openViewDetails`.

### Context-Aware Logic (LandingLoginPage)
The `LandingLoginPage` accepts an `isMobile` boolean flag in its constructor. This flag alters the logic in `toBeVisible` to check for different UI elements (e.g., "View in App" vs. "View in Desktop App").

## Entry Points
*   **`index.ts`**: This is the primary entry point for consuming this module. It exports all individual classes and provides a `pages` map for programmatic access. Test files should import from this file to access Page Objects.


---

## Summary

# Code Structure Documentation: `e2e-tests/playwright/lib/src/ui/pages`
