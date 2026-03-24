# Use Cases: server/channels/app/imports

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/imports`

---

# Use Cases Documentation: `server/channels/app/imports`

## Module Overview
This module provides the data structures and validation logic required to support bulk import workflows within the Channels Core subsystem. It enables the system to interpret and validate incoming data for entities such as Schemes, Roles, Teams, Channels, Users, Bots, Posts, and Direct Messages. The module ensures that any data submitted for import adheres to strict business rules and integrity constraints before it is processed by the broader system.

**Note:** This module acts as a supporting service for validation and data typing. It does not contain user interface (UI) controllers, API route handlers, or direct user interaction logic. The "User" in these use cases refers to the system or administrator initiating an import process, with the focus on the validation steps applied to the data provided.

---

## User Roles and Personas
*   **Status:** Not explicitly defined in code.
    *   *Note:* The provided code performs validation checks on data entities but does not contain role-based access control (RBAC) logic or permission checks to determine *who* can initiate an import. It only validates the *content* of the import (e.g., validating that a user has a valid role name, not that the requester has permission to create users).

---

## Key User Journeys and Workflows

The following workflows represent the logical validation processes applied to data during a bulk import operation. These workflows are triggered programmatically when import data is submitted to the system.

### 1. Validate Scheme Import Data
This workflow ensures that Scheme definitions within an import file are structurally sound and logically consistent.

*   **Trigger:** Submission of `SchemeImportData` for processing.
*   **Process:**
    1.  The system verifies the Scheme Scope is either "team" or "channel". Unknown scopes are rejected.
    2.  If the scope is **Team**, the system validates the presence of four required roles: `DefaultTeamAdminRole`, `DefaultTeamUserRole`, `DefaultChannelAdminRole`, and `DefaultChannelUserRole`.
    3.  If the scope is **Channel**, the system validates the presence of `DefaultChannelAdminRole` and `DefaultChannelUserRole`. It also ensures that `DefaultTeamAdminRole` and `DefaultTeamUserRole` are **not** present.
    4.  The system validates the name, display name, and description fields.
*   **Outcome:** Returns an `AppError` with specific details if validation fails; otherwise returns `nil` (success).

### 2. Validate Role Import Data
This workflow ensures that Role definitions include valid permissions recognized by the system.

*   **Trigger:** Submission of `RoleImportData` for processing.
*   **Process:**
    1.  The system validates the role name, display name, and description.
    2.  The system checks that all permissions listed in the role data are valid system permissions, matching against the `AllPermissions` or `DeprecatedPermissions` lists.
*   **Outcome:** Returns an `AppError` if invalid permissions or missing fields are detected.

### 3. Validate Team Import Data
This workflow enforces naming conventions and type restrictions for Teams being imported.

*   **Trigger:** Submission of `TeamImportData` for processing.
*   **Process:**
    1.  The system validates the Team Name against several constraints:
        *   Must be lowercase.
        *   Must contain only valid characters.
        *   Must not be a reserved name.
        *   Must not exceed `TeamNameMaxLength`.
    2.  The system validates the Team Type, ensuring it is either `TeamOpen` or `TeamInvite`.
*   **Outcome:** Returns an `AppError` (typically `BadRequest` or `NotFound`) if constraints are violated.

### 4. Validate Channel Import Data
This workflow ensures Channel integrity, including team associations and proper defaults.

*   **Trigger:** Submission of `ChannelImportData` for processing.
*   **Process:**
    1.  The system validates the Team reference to ensure the channel is associated with a valid team context.
    2.  The system validates the Channel Name and Type (must be `ChannelTypeOpen` or `ChannelTypePrivate`).
    3.  **Defaulting Logic:** If the Channel Display Name is missing or empty, the system automatically defaults it to the Channel Name.
*   **Outcome:** Returns an `AppError` if validation fails; proceeds with data containing defaulted values if valid.

### 5. Validate User Import Data
This workflow verifies the existence and validity of user assets, specifically profile images.

*   **Trigger:** Submission of `UserImportData` for processing.
*   **Process:**
    1.  The system checks the Profile Image Path.
    2.  The system verifies that the path is within the expected base path.
    3.  The system performs a file system check to ensure the image file actually exists on disk.
*   **Outcome:** Returns an `AppError` if the file is missing or the path is invalid.

### 6. Identify Import Manifest Files
This workflow supports the parsing of import archives by distinguishing manifest files from other data.

*   **Trigger:** Scanning files within an import archive.
*   **Process:**
    1.  The system evaluates file paths to determine if they are `.jsonl` files.
    2.  The system ensures the file is located at the root of the archive (ignoring exported attachments in subdirectories).
*   **Outcome:** Returns `true` if the file is a root manifest file, `false` otherwise.

---

## Business Process Flows

### Flow: Scheme Integrity Check
1.  **Input:** `SchemeImportData` object.
2.  **Decision:** Is Scope 'team' or 'channel'?
    *   *No:* -> **Stop** (Return Error: Invalid Scope).
3.  **Decision:** Is Scope 'team'?
    *   *Yes:* -> Check for `DefaultTeamAdminRole`, `DefaultTeamUserRole`, `DefaultChannelAdminRole`, `DefaultChannelUserRole`.
    *   *No:* -> Check for `DefaultChannelAdminRole`, `DefaultChannelUserRole`. Check for absence of Team roles.
4.  **Decision:** Are required roles present/absent as per scope?
    *   *No:* -> **Stop** (Return Error: Missing or Invalid Role Configuration).
5.  **End:** Data marked as valid.

### Flow: Team Name Sanitization & Validation
1.  **Input:** `TeamImportData` object.
2.  **Check:** Is name lowercase?
3.  **Check:** Is name length <= `TeamNameMaxLength`?
4.  **Check:** Is name reserved?
5.  **Check:** Is type `TeamOpen` or `TeamInvite`?
6.  **Decision:** Did any checks fail?
    *   *Yes:* -> **Stop** (Return `AppError` with specific failure reason).
7.  **End:** Data marked as valid.

---

## Feature Descriptions (User Perspective)

*   **Bulk Data Validation:** A feature that automatically inspects bulk import files for errors before processing. It prevents invalid data (such as incorrectly named teams, channels with invalid types, or schemes with missing roles) from entering the system.
*   **Smart Channel Defaults:** A feature that automatically populates a Channel's Display Name with its Name if the Display Name is omitted during the import process.
*   **Asset Verification:** A feature that ensures user profile images referenced in an import file actually exist on the server's disk, preventing broken image links post-import.

---

## Edge Cases and Error Handling

The module implements defensive validation to handle specific edge cases:

*   **Invalid Scheme Scopes:** Attempts to import schemes with scopes other than 'team' or 'channel' result in a `BadRequest` error.
*   **Malformed Role Sets:** Importing a Team Scheme without the required four default roles results in a validation error.
*   **Reserved Team Names:** Attempts to import a team with a name that is reserved by the system are blocked.
*   **Missing Profile Images:** If a user import references a profile image that does not exist on the disk at the specified path, the validation fails.
*   **Invalid Permissions:** Roles containing permissions not listed in the system's `AllPermissions` or `DeprecatedPermissions` lists are rejected.

---

## Common Usage Patterns

*   **Early Return Pattern:** Validation functions utilize an early return pattern. As soon as a validation rule is broken (e.g., a name is too long), the function returns an `AppError` immediately rather than continuing to check subsequent rules.
*   **File System Dependency:** User validation is dependent on the server's file system state; it cannot be validated purely by inspecting the data structure (it checks for actual file existence).
*   **Pointer-based Optionality:** The import data structures (`import_types.go`) utilize pointers for fields (e.g., `*string`), allowing the system to distinguish between a field being set to empty versus a field being omitted (null) during the import process.


---

## Summary

# Use Cases Documentation: `server/channels/app/imports`
