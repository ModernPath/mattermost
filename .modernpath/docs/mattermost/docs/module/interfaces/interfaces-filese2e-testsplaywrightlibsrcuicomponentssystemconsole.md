# Interfaces: e2e-tests/playwright/lib/src/ui/components/system_console

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/ui/components/system_console`

---

This document describes the programmatic interfaces provided by the System Console components within the E2E testing subsystem. These components follow the Page Object Model (POM) pattern, acting as the integration layer between Playwright test scripts and the Mattermost System Console user interface.

## Overview

The module provides a structured API for interacting with the System Console's navigation, configuration sections, and common UI elements (modals, form controls). Communication is handled via Playwright's `Locator` API, targeting specific DOM elements often identified by test IDs or accessible names.

## Core Interaction Interfaces (Base Components)

These reusable components provide standardized methods for interacting with common form elements found throughout the System Console.

### Form Controls (`base_components.ts`)

| Component | Method | Parameter | Return Type | Description |
| :--- | :--- | :--- | :--- | :--- |
| **RadioSetting** | `selectTrue()` | N/A | `Promise<void>` | Selects the "True" radio option. |
| | `selectFalse()` | N/A | `Promise<void>` | Selects the "False" radio option. |
| | `toBeTrue()` | N/A | `Promise<void>` | Asserts the "True" option is checked. |
| | `toBeFalse()` | N/A | `Promise<void>` | Asserts the "False" option is checked. |
| **TextInputSetting** | `fill(value)` | `string` | `Promise<void>` | Inputs text into the field. |
| | `getValue()` | N/A | `Promise<string>` | Retrieves current input value. |
| | `clear()` | N/A | `Promise<void>` | Clears the input field. |
| **DropdownSetting** | `select(option)` | `string` | `Promise<void>` | Selects an option from the dropdown. |
| | `getSelectedValue()` | N/A | `Promise<string>` | Retrieves the currently selected value. |

### Modal Dialogs (`base_modal.ts`)

| Component | Method | Parameter | Return Type | Description |
| :--- | :--- | :--- | :--- | :--- |
| **BaseModal** | `close()` | N/A | `Promise<void>` | Clicks the close button. |
| | `cancel()` | N/A | `Promise<void>` | Clicks the cancel button. |
| | `clickButton(name)` | `string` | `Promise<void>` | Clicks a button by its accessible name. |
| **ConfirmModal** | `confirm()` | N/A | `Promise<void>` | Clicks the `#confirmModalButton`. |

## Navigation Interfaces

### Sidebar (`sidebar.ts`)
The `SystemConsoleSidebar` class provides the primary interface for navigating between different configuration categories.

*   **Search Interface**:
    *   `search(text: string)`: Filters sidebar settings.
    *   `clearSearch()`: Resets the search input.
*   **Section Interaction**:
    *   `SidebarSection.click()`: Navigates to the specific section.
    *   `SidebarSection.isActive()`: Returns `Promise<boolean>` based on the presence of the `sidebar-section-title--active` CSS class.

### Navbar (`navbar.ts`)
The `SystemConsoleNavbar` handles top-level navigation actions.
*   `clickBack()`: Navigates back to the team view from the System Console.

## Section-Specific Configuration Interfaces

These interfaces represent specific pages within the System Console and their unique integration points.

### Reporting: Team Statistics (`team_statistics.ts`)
*   `selectTeam(name: string)`: Filters statistics by team display name.
*   `selectTeamById(id: string)`: Filters statistics by team ID.
*   `getSelectedTeam()`: Returns the value of the currently selected team.
*   `toHaveTeamHeader(name: string)`: Asserts the header matches the selected team.
*   `StatCard.getValue()`: Retrieves text from a specific statistic card.

### Site Configuration: Localization (`localization.ts`)
*   `turnOnAutoTranslation()`: Toggles the auto-translation feature to the 'on' state.
*   `isToggleOn()`: Returns `Promise<boolean>` for the auto-translation state.
*   `selectTranslationProvider(label: string)`: Selects a provider (e.g., "Mattermost Agents") from the dropdown.
*   `save()`: Persists localization changes.

### Site Configuration: Notifications (`notifications.ts`)
*   `save()`: Clicks the Save button.
*   **Composition**: Integrates `RadioSetting`, `TextInputSetting`, and `DropdownSetting` for email and notification configuration.

### Environment: Mobile Security (`mobile_security.ts`)
*   `save()`: Persists mobile security settings.
*   **Sub-Interfaces**:
    *   `GeneralMobileSecurityPanel`: Interfaces for biometric and jailbreak settings.
    *   `MicrosoftIntunePanel`: Interfaces for Intune MAM, Client IDs, and Tenant IDs.

## Integration Protocols & Error Handling

### Communication Protocol
*   **DOM Interaction**: All components communicate with the Mattermost web application via Playwright's `Locator` API.
*   **Selectors**: Primarily uses `getByTestId`, `getByRole`, and exact text matching (e.g., `this.container.getByText('Edition and License', {exact: true})`).

### Error Handling & Status Verification
*   **Visibility Checks**: All major components implement a `toBeVisible()` method that uses Playwright's `expect(locator).toBeVisible()` to fail tests if the UI state is incorrect.
*   **State Validation**: Components like `RadioSetting` use `expect(locator).toBeChecked()` to verify the application's internal state matches the expected configuration.
*   **Save Feedback**: Sections like `Notifications` and `MobileSecurity` include locators for error message containers to detect failed save operations.

## External Service Integrations
As evidenced by `localization.ts` and `mobile_security.ts`, the UI interfaces support configuration for the following external integrations:
*   **Translation Providers**: Mattermost Agents, LibreTranslate.
*   **Mobile Management**: Microsoft Intune (MAM).


---

## Summary

This document describes the programmatic interfaces provided by the System Console components within the E2E testing subsystem. These components follow the Page Object Model (POM) pattern, acting as the integration layer between Playwright test scripts and the Mattermost System Console user interface.
