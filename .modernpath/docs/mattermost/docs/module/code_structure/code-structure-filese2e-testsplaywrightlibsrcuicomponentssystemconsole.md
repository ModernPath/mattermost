# Code Structure: e2e-tests/playwright/lib/src/ui/components/system_console

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/ui/components/system_console`

---

This documentation describes the technical architecture and code organization of the `e2e-tests/playwright/lib/src/ui/components/system_console` module.

## Module Overview
The module implements a structured **Page Object Model (POM)** for the Mattermost System Console. It is organized hierarchically to mirror the System Console's user interface, separating global navigation elements (sidebar, navbar, header) from specific configuration sections (Site Configuration, Reporting, Environment, etc.).

The module relies heavily on **Composition** and **Inheritance** to manage UI complexity, using a set of reusable base components to handle standard form elements like radio buttons, text inputs, and dropdowns.

## Directory Structure
The module is organized into a root directory containing global components and a `sections/` subdirectory for specific page content.

- **Root Directory**: Contains global UI components and base abstractions.
    - `base_components.ts`: Reusable form controls (Radio, Text, Dropdown).
    - `base_modal.ts`: Base and specialized modal dialogs.
    - `sidebar.ts`: The primary navigation controller for the System Console.
    - `sidebar_header.ts`: The top portion of the sidebar.
    - `header.ts`: The main content area header.
    - `navbar.ts`: The top navigation bar (containing the "Back" link).
- **`sections/`**: Sub-categorized by the functional areas of the System Console.
    - `about/`: Contains `edition_and_license.ts`.
    - `environment/`: Contains `mobile_security.ts`.
    - `reporting/`: Contains `team_statistics.ts`.
    - `site_configuration/`: Contains `localization.ts`, `notifications.ts`, and `users_and_teams.ts`.
    - `system_users/`: Contains `feature_discovery.ts`.

## Key Components & Responsibilities

### Navigation & Layout
- **`SystemConsoleSidebar`**: A complex page object that aggregates multiple category classes (`AboutCategory`, `ReportingCategory`, `UserManagementCategory`, etc.). It manages the search functionality and provides access to individual `SidebarSection` instances.
- **`SystemConsoleNavbar`**: Manages the top-level navigation, specifically the "Back" link to exit the System Console.
- **`SystemConsoleHeader`**: Standardizes interactions with the title area of the main content pane.

### Reusable Base Components (`base_components.ts`)
These classes provide a consistent API for interacting with standard Mattermost UI elements:
- **`RadioSetting`**: Handles "True/False" radio button groups.
- **`TextInputSetting`**: Manages text input fields, including clearing and retrieving values.
- **`DropdownSetting`**: Abstracts interactions with `<select>` elements.
- **`AdminSectionPanel`**: A base class for collapsible or distinct panels within an admin page.

### Modals (`base_modal.ts`)
- **`BaseModal`**: Provides common methods for `close`, `cancel`, and `clickButton`.
- **`ConfirmModal`**: Extends `BaseModal` to include a specific `confirm` action targeting the `#confirmModalButton`.

### Section-Specific Page Objects
These classes encapsulate the locators and logic for specific settings pages:
- **`TeamStatistics`**: Manages complex reporting UI including `StatCard`, `ChartSection`, and `TableSection`.
- **`MobileSecurity`**: Uses composition to manage two sub-panels: `GeneralMobileSecurityPanel` and `MicrosoftIntunePanel`.
- **`Notifications`**: Composes multiple `RadioSetting`, `TextInputSetting`, and `DropdownSetting` instances to model the notification configuration page.

## Architectural Patterns

### 1. Page Object Model (POM)
Every file in this module implements the POM pattern, encapsulating Playwright `Locator` logic within class methods to decouple test scripts from UI changes.

### 2. Composition
Complex page objects are built by instantiating smaller, reusable components.
- **Example**: `Notifications` instantiates `RadioSetting` and `TextInputSetting` in its constructor.
- **Example**: `SystemConsoleSidebar` is composed of multiple `SidebarCategory` objects.

### 3. Inheritance
Used to share logic between similar UI structures.
- **Example**: `ConfirmModal` extends `BaseModal`.
- **Example**: `GeneralMobileSecurityPanel` and `MicrosoftIntunePanel` extend `AdminSectionPanel`.
- **Example**: Various categories in the sidebar (e.g., `AboutCategory`, `ReportingCategory`) extend the `SidebarCategory` base class.

## Dependency Graph

```mermaid
graph TD
    subgraph Sections
        Notifications --> BaseComponents
        MobileSecurity --> BaseComponents
        UsersAndTeams --> BaseComponents
        TeamStatistics
        Localization
    end

    subgraph Navigation
        SystemConsoleSidebar --> SystemConsoleSidebarHeader
        SystemConsoleSidebar --> SidebarCategory
        SidebarCategory --> SidebarSection
    end

    subgraph Base
        BaseComponents
        BaseModal
        ConfirmModal --> BaseModal
    end

    Sections -.-> Navigation
    Sections -.-> Base
```

### External Dependencies
- **`@playwright/test`**: All components use the `Locator` API for element selection and the `expect` library for assertions (e.g., `toBeVisible`, `toBeChecked`).

### Internal Dependencies
- **`./base_components`**: Imported by almost all files in the `sections/` directory to handle form controls.
- **`./sidebar_header`**: Imported by `sidebar.ts` to manage the top portion of the navigation menu.

## Code Patterns & Naming Conventions
- **Visibility Checks**: Most classes implement a `toBeVisible()` method that asserts the presence of the main container and key sub-elements (like headers).
- **Action Methods**: Methods that modify state (e.g., `save()`, `click()`, `fill()`) are asynchronous and return `Promise<void>`.
- **Getter Methods**: Methods that retrieve state (e.g., `getValue()`, `isActive()`, `getSelectedValue()`) return `Promise<string>` or `Promise<boolean>`.
- **Locator Strategy**: Elements are primarily targeted using `data-testid`, ARIA roles (`getByRole`), or exact text matches.


---

## Summary

This documentation describes the technical architecture and code organization of the `e2e-tests/playwright/lib/src/ui/components/system_console` module.
