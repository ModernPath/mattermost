# Interfaces: e2e-tests/playwright/lib/src

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src`

---

This documentation describes the interfaces, protocols, and integration points for the `e2e-tests/playwright/lib/src` module. This module serves as a core integration layer between Playwright E2E tests, the Mattermost Server API, browser-level APIs, and external mock services.

## 1. External Service Integrations

### 1.1 Mattermost Server API (REST)
The module interacts extensively with the Mattermost Server API to configure the environment and verify state.
*   **Authentication & Session Management**: 
    *   `loginByAPI`: Performs a login request to the server. It persists the authentication state to the filesystem as a JSON `storageState` file, allowing subsequent browser contexts to bypass UI login flows.
    *   **Local Storage Injection**: During the login process, it injects `{"__landingPageSeen__": "true"}` into the browser's local storage to bypass onboarding screens.
*   **Configuration & Feature Flags**:
    *   `shouldHaveFeatureFlag`: Queries server configuration to assert the state of specific feature flags.
    *   `enableAutotranslationConfig` / `disableAutotranslationConfig`: Updates server-side settings to toggle the Autotranslation feature, specifically targeting the `libretranslate` provider.
*   **License Management**:
    *   `requestTrialLicense`: Sends an HTTP request to the server to provision a trial license using predefined company and contact details.
    *   `ensureLicense`: Checks for an active license and conditionally triggers a trial request if the environment is not "dev".
*   **Plugin & Policy Management (ABAC)**:
    *   Functions in `server/` (exported via `index.ts`) interact with the server to enable/disable Attribute-Based Access Control (ABAC), create/edit/delete policies, and run synchronization jobs.
*   **Data Provisioning**:
    *   `global_setup.ts` utilizes the admin API to create default users, verify teams, and delete non-essential channels (except 'town-square' and 'off-topic') when `resetBeforeTest` is enabled.

### 1.2 LibreTranslate (Mock/Real)
The module integrates with translation services for testing the Autotranslation subsystem.
*   **Protocol**: HTTP
*   **Endpoint Control**: `setMockSourceLanguage`
*   **Behavior**: Sends requests to a mock LibreTranslate server to control language detection results.
*   **Timeout**: Requests to the mock server are configured with a 5000ms timeout via `AbortController`.
*   **Error Handling**: Specifically catches 404 errors to allow tests to fail gracefully if a real LibreTranslate server is used instead of the mock.

## 2. Browser & Protocol Integrations

### 2.1 Chrome DevTools Protocol (CDP)
The module uses CDP to bypass standard high-level input APIs for specialized testing.
*   **Purpose**: Simulating Korean Input Method Editor (IME) behavior.
*   **Implementation**: `typeKoreanWithIme` sends raw composition events via CDP to mimic the step-by-step Jamo decomposition process of Hangul characters.
*   **Constraint**: This interface is restricted to Chrome-based browsers.

### 2.2 Browser API Monkey Patching
The module intercepts native browser behaviors to make them deterministic for testing.
*   **Notification API Stubbing**:
    *   `stubNotification`: Overrides the global `window.Notification` constructor.
    *   **Data Capture**: Intercepted notifications are stored in a window-level array.
    *   **Polling Interface**: `waitForNotification` provides a polling mechanism to retrieve captured notification data from the page context.

## 3. Authentication & Authorization

### 3.1 Session Persistence
Authentication is handled primarily via API to generate `storageState`.
*   **Storage Format**: Filesystem-based JSON.
*   **Naming Convention**: State files are named using a pattern: `[timestamp]-[loginID]-[password]-[token?]-[LDAP?]`.

### 3.2 System Admin Setup
The `baseGlobalSetup` interface ensures a system administrator account exists and is configured with specific preferences:
*   `tutorial_step`: Set to "finished".
*   `thread_pane_step`: Set to "finished".
*   `onboarding_task_list`: Set to "finished".

## 4. Data Structures & Formats

### 4.1 Notification Intercept Format
Used when intercepting browser notifications:
```typescript
type NotificationData = {
    title: string;
    options: NotificationOptions; // Standard Web API NotificationOptions
}
```

### 4.2 Autotranslation Configuration
Interface for enabling translation services:
```typescript
type EnableAutotranslationOptions = {
    mockBaseUrl?: string;
    targetLanguages?: string[]; // Defaults to ['en', 'es']
}
```

### 4.3 Test Arguments
The `TestArgs` type defines the structure passed to extended Playwright tests:
*   `page`: Playwright Page object.
*   `locator`: Playwright Locator utility.
*   `browserName`: String identifier of the browser.
*   `viewport`: Dimensions of the test window.

## 5. File System Integration
The module acts as an interface for local asset management:
*   **Asset Resolution**: Resolves paths to a local `asset` directory or a common library asset directory.
*   **MIME Type Detection**: Uses the `mime-types` library to determine the correct Content-Type before converting local files into browser-compatible `File` or `Blob` objects for upload simulation.
*   **Root Discovery**: `findPlaywrightRoot` traverses the directory tree upwards to locate the testing framework's root configuration.

## 6. Error Handling & Status Codes
*   **HTTP 404**: Specifically handled in autotranslation helpers to distinguish between mock and real servers.
*   **Timeouts**: 5000ms limit for mock translation server control.
*   **Assertions**: Uses Playwright's `expect` for validation, which throws test-failing errors when server states (feature flags, plugin status) do not match expectations.


---

## Summary

This documentation describes the interfaces, protocols, and integration points for the `e2e-tests/playwright/lib/src` module. This module serves as a core integration layer between Playwright E2E tests, the Mattermost Server API, browser-level APIs, and external mock services.
