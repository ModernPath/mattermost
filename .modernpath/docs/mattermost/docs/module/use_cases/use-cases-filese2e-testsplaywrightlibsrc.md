# Use Cases: e2e-tests/playwright/lib/src

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/playwright/lib/src`

---

This documentation describes the user workflows and business processes implemented in the `e2e-tests/playwright/lib/src` module. This module serves as a core library for orchestrating end-to-end testing scenarios, simulating user interactions, and managing server-side configurations.

## Overview
From a use-case perspective, this module provides the infrastructure to simulate complex user behaviors (such as localized text input and notification handling) and administrative workflows (such as license management and feature flag configuration). It ensures that the testing environment is in a predictable state before user journeys are executed.

## User Roles and Personas
The following roles are explicitly evidenced through the implementation of setup scripts and API interactions:

*   **System Administrator:** Responsible for global server configuration, license management, plugin administration, and environment cleanup (e.g., deleting non-default teams and channels).
*   **End User:** Interacts with the messaging interface, manages personal preferences (e.g., autotranslation settings), and performs standard actions like logging in and uploading files.
*   **Remote User:** A specific user type subject to time-of-day constraints (active between 06:00 and 22:00) for specific calculations.

## Key User Journeys and Workflows

### 1. Automated Session Initialization
Users (via the test runner) bypass manual login forms to reach a ready-to-use state.
*   **Workflow:** The system performs an API-based login using `loginByAPI`, saves the authentication state to the filesystem, and injects a `__landingPageSeen__` flag into local storage to bypass the initial onboarding landing page.
*   **Result:** The user is immediately placed within the application context (e.g., `ChannelsPage` or `SystemConsolePage`).

### 2. Specialized Korean Text Input (IME)
Simulates the nuanced process of typing Korean Hangul characters, which requires character composition.
*   **Workflow:** Instead of sending a finished string, the system uses `typeKoreanWithIme` to decompose syllables into Jamo (consonants/vowels) and sends them via the Chrome DevTools Protocol.
*   **Business Purpose:** To test and reproduce specific composition bugs that occur during real-time IME input which standard "type" commands cannot detect.

### 3. Notification Interaction & Verification
Simulates a user receiving and acknowledging browser-level notifications.
*   **Workflow:** The `stubNotification` function intercepts the browser's native Notification API. The system then uses `waitForNotification` to poll for the arrival of expected alerts.
*   **Result:** Allows verification of system alerts in headless environments where native OS notifications are unavailable.

### 4. Autotranslation Configuration
A workflow for users to manage how messages are translated within specific channels.
*   **Workflow:** 
    1.  **Admin:** Enables the "LibreTranslate" provider at the server level via `enableAutotranslationConfig`.
    2.  **User/Admin:** Enables or disables translation for a specific channel using `enableChannelAutotranslation`.
    3.  **User:** Sets personal opt-in preferences for a channel via `setUserChannelAutotranslation`.
*   **Edge Case:** The system handles scenarios where a real translation server is used instead of a mock by catching 404 errors during source language detection.

### 5. Environment Sanitization and Setup
A sequence of actions performed by the System Admin to ensure a "clean slate" before testing.
*   **Workflow:**
    1.  Verify the Admin email and server license.
    2.  If `resetBeforeTest` is active, delete all teams except the default team.
    3.  Delete all channels in the default team except 'town-square' and 'off-topic'.
    4.  Configure user preferences to skip the tutorial, thread pane step, and onboarding task list.

## Business Process Flows

### License and Feature Gating
The system enforces business rules regarding what features are available based on the server's license and configuration.
*   **Constraint:** Autotranslation features are only accessible if the license SKU is 'entry' or 'advanced' (`hasAutotranslationLicense`).
*   **Validation:** Tests are automatically skipped if a required feature flag is not set (`skipIfFeatureFlagNotSet`) or if no valid license is detected (`skipIfNoLicense`).
*   **Trial Requests:** In non-development environments, the system can automatically request a trial license if one is missing (`requestTrialLicense`).

### High Availability (HA) Deployment Validation
Ensures the infrastructure meets enterprise-grade requirements before executing tests.
*   **Validation:** If HA is enabled in the test config, `ensureServerDeployment` validates that clustering is active, the cluster name is correct, and the exact number of expected nodes are online.

### Attribute-Based Access Control (ABAC) Management
Though implementation details are in sub-modules, the library exposes a workflow for managing access policies.
*   **Actions:** Users can create basic or advanced policies, edit existing policies, and delete them to test permission-restricted workflows.

## Common Usage Patterns

*   **File Upload Simulation:** Users prepare for file uploads by converting local assets into browser-compatible `File` or `Blob` objects using `getFileFromAsset`.
*   **Conditional Test Execution:** Using `shouldRunInLinux` or `shouldHaveCallsEnabled` to ensure tests only execute in environments that support the specific feature or OS.
*   **Resource Identification:** Generating unique identifiers for new entities (teams, channels, users) using `getRandomId` to avoid collisions during parallel test runs.

## Edge Cases and Error Handling
*   **Notification Timeouts:** If expected notifications do not appear within a specified polling period, the system logs an error to the console.
*   **Mock Server Fallback:** When configuring autotranslation, the system attempts to contact a mock server but includes logic to gracefully ignore failures if a real server is detected.
*   **File Existence:** The `getFileData` utility throws an explicit error if a requested asset is missing, preventing silent failures during upload tests.
*   **Time-of-Day Constraints:** Remote user calculations are restricted to the window between 06:00 and 22:00.


---

## Summary

This documentation describes the user workflows and business processes implemented in the `e2e-tests/playwright/lib/src` module. This module serves as a core library for orchestrating end-to-end testing scenarios, simulating user interactions, and managing server-side configurations.
