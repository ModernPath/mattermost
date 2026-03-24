# Data Models: e2e-tests/playwright/lib/src/ui/components/system_console

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright/lib/src/ui/components/system_console`

---

This document details the data structures and entity representations within the System Console E2E testing module. As this is a testing module, "data models" refer to the Page Object Model (POM) representations of UI-bound configuration data and the hierarchical structures used to interact with the Mattermost System Console.

## Overview

The module defines a structured representation of the System Console's configuration state. It maps UI components to data-driven objects, categorizing settings into logical entities such as "Notifications," "Mobile Security," and "Localization." Data is primarily handled through reusable "Base Components" that model standard input types (Radios, Text Inputs, Dropdowns).

## Key Data Structures

### Base Input Components
These classes define the primitive data types used across the System Console configuration sections.

| Component | Data Type Representation | Attributes/Constraints |
| :--- | :--- | :--- |
| `RadioSetting` | Boolean (True/False) | Constrained to labels 'True' and 'False'. |
| `TextInputSetting` | String | Represents a single text field with a label. |
| `DropdownSetting` | Enumerated/String | Represents a selection from a predefined list of options. |

### Reporting & Statistics Structures
Used in the `TeamStatistics` section to model read-only data points.

| Structure | Fields | Description |
| :--- | :--- | :--- |
| `StatCard` | `title`, `value` | Represents a single metric (e.g., User Count). |
| `ChartSection` | `title`, `hasNoData` (boolean) | Models a graphical data representation. |
| `TableSection` | `title` | Models a tabular data display. |

## Entity Definitions

The following entities represent specific configuration pages within the System Console. Each entity encapsulates a set of data fields.

### Notifications Configuration
Defined in `sections/site_configuration/notifications.ts`.
- **Fields:**
    - Various `RadioSetting` instances for enabling/disabling features.
    - `DropdownSetting` for notification content types.
    - `TextInputSetting` for email configuration fields.

### Mobile Security Configuration
Defined in `sections/environment/mobile_security.ts`. This entity uses a nested structure.
- **GeneralMobileSecurityPanel:**
    - `biometricAuthentication`: RadioSetting
    - `jailbreakProtection`: RadioSetting
- **MicrosoftIntunePanel:**
    - `enableIntuneMAM`: RadioSetting
    - `authProvider`: DropdownSetting
    - `tenantId`: TextInputSetting
    - `clientId`: TextInputSetting

### Localization Configuration
Defined in `sections/site_configuration/localization.ts`.
- **Fields:**
    - `autoTranslation`: Toggle (Boolean state)
    - `translationProvider`: Dropdown (Options: "Mattermost Agents", "LibreTranslate")

### Users and Teams Configuration
Defined in `sections/site_configuration/users_and_teams.ts`.
- **Fields:**
    - `useAnonymousChannelAndTeamUrls`: RadioSetting

## Relationships (Composition Model)

The module follows a strict compositional hierarchy to represent the System Console data map.

```mermaid
classDiagram
    class SystemConsoleSidebar {
        +AboutCategory about
        +ReportingCategory reporting
        +UserManagementCategory userManagement
        +EnvironmentCategory environment
    }
    class SidebarCategory {
        +SidebarSection[] sections
    }
    class MobileSecurity {
        +GeneralMobileSecurityPanel general
        +MicrosoftIntunePanel intune
    }
    class Notifications {
        +RadioSetting enableEmail
        +TextInputSetting smtpServer
        +DropdownSetting pushContents
    }

    SystemConsoleSidebar *-- SidebarCategory
    SidebarCategory *-- SidebarSection
    MobileSecurity *-- GeneralMobileSecurityPanel
    MobileSecurity *-- MicrosoftIntunePanel
    Notifications *-- RadioSetting
    Notifications *-- TextInputSetting
    Notifications *-- DropdownSetting
```

### Explicit Associations
- **SystemConsoleSidebar:** Aggregates categories (`AboutCategory`, `ReportingCategory`, `UserManagementCategory`, `SystemAttributesCategory`, `EnvironmentCategory`, `SiteConfigurationCategory`, `AuthenticationCategory`).
- **SidebarCategory:** Acts as a container for multiple `SidebarSection` instances.
- **MobileSecurity:** Composes `GeneralMobileSecurityPanel` and `MicrosoftIntunePanel` to represent the complete mobile security data set.

## Data Validation Rules

Validation logic is primarily focused on UI state and attribute presence:

- **Active State Validation:** A `SidebarSection` is considered active if its associated DOM element contains the CSS class `sidebar-section-title--active` (defined in `sidebar.ts`).
- **Radio Constraints:** The `RadioSetting` component explicitly expects labels for "True" and "False" to facilitate interaction (defined in `base_components.ts`).
- **Visibility Requirements:** Most entities implement a `toBeVisible()` method that asserts the presence of both a container and a specific header (e.g., `EditionAndLicense` requires the "Edition and License" header text).

## Persistence Interactions

While this module does not define database schemas, it models the persistence trigger:
- **Save Action:** Present in `Notifications`, `UsersAndTeams`, `Localization`, and `MobileSecurity`. This method interacts with a "Save" button locator to persist the state of the encapsulated fields.
- **Error State:** The `Notifications` and `MobileSecurity` entities include locators for error messages to detect failures during the data persistence process.


---

## Summary

This document details the data structures and entity representations within the System Console E2E testing module. As this is a testing module, "data models" refer to the Page Object Model (POM) representations of UI-bound configuration data and the hierarchical structures used to interact with the Mattermost System Console.
