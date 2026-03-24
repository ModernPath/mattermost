# Code Structure: e2e-tests/playwright/lib/src

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src`

---

# Technical Architecture & Code Organization: `e2e-tests/playwright/lib/src`

This module serves as the core library for the Playwright-based end-to-end testing framework. It provides infrastructure for browser management, server state validation, specialized input simulation (IME), and test environment orchestration.

## Module Organization and Naming Conventions

The module follows a centralized export pattern using a "barrel" file (`index.ts`) to expose its public API. The internal organization is categorized into infrastructure management, feature-specific helpers, and shared utilities.

### Key Architectural Patterns
*   **Barrel Pattern:** `index.ts` aggregates and re-exports functionality from across the library, simplifying imports for test authors.
*   **Facade:** Modules like `autotranslation_helpers.ts` and `index.ts` provide simplified interfaces to complex subsystems (e.g., admin APIs and UI components).
*   **Monkey Patching:** Used in `mock_browser_api.ts` to override native browser APIs (Notification) for deterministic testing.
*   **Protocol Adapter:** `ime.ts` interacts directly with the Chrome DevTools Protocol (CDP) to simulate low-level input events.
*   **Factory Method:** `browser_context.ts` and `file.ts` use factory patterns to instantiate browser contexts and file/blob objects respectively.

## Directory Structure and Components

The following structure is derived from the module's internal references and file contents:

### Core Infrastructure
*   **`index.ts`**: The primary entry point. It re-exports test fixtures, page objects (from `./ui/pages`), components (from `./ui/components`), and server helpers.
*   **`browser_context.ts`**: Contains the `TestBrowser` class. It manages the lifecycle of Playwright browser contexts and implements `loginByAPI` to bypass UI-based login flows by persisting storage state to the filesystem.
*   **`global_setup.ts`**: Orchestrates the pre-test environment. It handles admin user creation, license verification, and data cleanup (deleting non-default teams/channels).
*   **`types.ts`**: Centralizes TypeScript interfaces, specifically `TestArgs` and `ScreenshotOptions`.

### Server & Feature Helpers
*   **`flag.ts`**: A suite of assertion helpers for validating server state, including feature flags, plugin status (Calls, Playbooks), and High Availability (HA) cluster configurations.
*   **`autotranslation_helpers.ts`**: Manages the configuration of the Autotranslation feature, including interactions with mock translation servers.
*   **`ime.ts`**: Provides specialized utilities for simulating Korean Hangul character composition via CDP, decomposing syllables into Jamo.
*   **`mock_browser_api.ts`**: Stubs the browser `Notification` API to capture and verify alerts in headless environments.

### Utilities
*   **`util.ts`**: Provides low-level helpers for time management (`duration`), random ID generation (lazy-loading `uuid`), and filesystem path resolution (`findPlaywrightRoot`).
*   **`file.ts`**: Handles file system operations to generate `File` and `Blob` objects from local assets for upload simulations.
*   **`constant.ts`**: Defines shared string identifiers for plugins and numeric constraints for time-based logic.

## Dependency Graph

### Internal Dependencies
The module relies on several internal sub-directories not fully detailed in this specific source set but referenced via imports:
*   **`./ui/pages`**: Source for page objects like `ChannelsPage`, `SystemConsolePage`, and `LoginPage`.
*   **`./ui/components`**: Source for granular UI elements like `GlobalHeader`, `PostDotMenu`, and `SettingsModal`.
*   **`./server`**: Contains server-side initialization and configuration logic (`./server/init`, `./server/default_config`).
*   **`./test_config`**: Centralized test configuration.

### External Dependencies
*   **`@playwright/test`**: Core testing framework and assertion library.
*   **`@mattermost/client`**: Used for interacting with the Mattermost Server API.
*   **`@mattermost/types`**: Provides type definitions for plugins, preferences, and users.
*   **`uuid`**: Generated random identifiers (lazy-loaded in `util.ts`).
*   **`mime-types`**: Determines MIME types for file asset resolution in `file.ts`.

## Code Patterns & Decisions

### Authentication Strategy
The framework prioritizes API-based authentication over UI-based login to increase test speed and reliability. `browser_context.ts` implements a mechanism to:
1.  Perform a login via the server API.
2.  Save the session state (cookies/local storage) to a file.
3.  Inject a `__landingPageSeen__: true` flag into local storage to bypass onboarding screens.

### Environment Validation
`flag.ts` implements "Guard Clauses" and "Conditional Test Skipping." Tests can programmatically skip execution if specific criteria are not met, such as:
*   Missing enterprise licenses (`skipIfNoLicense`).
*   Feature flags not being enabled (`skipIfFeatureFlagNotSet`).
*   Operating system mismatches (`shouldRunInLinux`).

### Specialized Input Handling
The `ime.ts` module addresses limitations in standard Playwright `type` commands by using a `Decomposition` pattern. It breaks down Korean characters into constituent parts and sends raw CDP events (`compositionstart`, `compositionupdate`, `compositionend`) to simulate realistic user behavior for internationalization testing.

## Mermaid Diagram: Module Relationships

```mermaid
graph TD
    subgraph "Public API"
        Index[index.ts]
    end

    subgraph "Infrastructure"
        BC[browser_context.ts]
        GS[global_setup.ts]
        Types[types.ts]
    end

    subgraph "Feature Helpers"
        Flag[flag.ts]
        Auto[autotranslation_helpers.ts]
        IME[ime.ts]
        Mock[mock_browser_api.ts]
        File[file.ts]
    end

    subgraph "Shared Utilities"
        Util[util.ts]
        Const[constant.ts]
    end

    Index --> BC
    Index --> GS
    Index --> Flag
    Index --> Auto
    Index --> IME
    Index --> File
    Index --> Util
    
    BC --> Util
    Flag --> Const
    File --> Util
    GS --> Util
    GS --> Flag
```

*Note: Relationships are based on explicit imports and re-exports found in the provided data.*


---

## Summary

# Technical Architecture & Code Organization: `e2e-tests/playwright/lib/src`
