# Use Cases: tools/mmgotool

**Tier:** module
**Angle:** use_cases
**Target:** `tools/mmgotool`

---

# Use Cases Documentation: `tools/mmgotool`

## Module Overview
The `mmgotool` module is a Command Line Interface (CLI) utility designed for developers and build processes to manage internationalization (i18n) tasks within the Mattermost codebase. It provides a command-line interface to extract translation keys from source code, validate translation consistency, and clean up translation files.

The tool operates as a standalone executable that delegates execution to specific command suites, primarily focused on parsing Go source files (AST walking) to manage localization resources.

## User Roles and Personas
*   **Not explicitly defined in code**: The provided code does not contain authentication, authorization, or role-based access control logic. The tool is intended for execution by users or scripts with direct access to the codebase and the CLI environment.

## Key User Workflows

### 1. Extract Translation Keys
This workflow allows the user to generate or update the base translation file (e.g., `en.json`) by scanning source code directories for translatable strings.

*   **Trigger**: User invokes the `extract` command (`ExtractCmd`).
*   **Process**:
    1.  The tool walks through specified source directories (`server`, `enterprise`, `model`, `plugin`, `portal`) to parse Go files.
    2.  It utilizes Abstract Syntax Tree (AST) walking to identify translation strings in the code.
    3.  The `vendor` directory is explicitly skipped during this walk.
    4.  Identified strings are compiled and used to update the base translation file.
*   **Business Rules**:
    *   **Contributor Mode**: If enabled, translation keys prefixed with `ent.` (enterprise keys) are preserved in the output file even if they are not found in the currently scanned source code.
    *   **Directory Constraints**: If the `portal-dir` parameter is specified, the `enterprise-dir` and `server-dir` parameters must not be specified. In this mode, dynamically generated strings are skipped.

### 2. Check Translation Consistency
This workflow enables the user to validate the integrity of translation files by comparing the source code against the existing base translation file.

*   **Trigger**: User invokes the `check` command (`CheckCmd`).
*   **Process**:
    1.  The tool extracts strings currently present in the source code (similar to the extraction workflow).
    2.  It reads and unmarshals the existing base translation file.
    3.  It compares the two datasets to identify discrepancies.
*   **Outcome**: The system reports keys that are present in the code but missing from the translation file, or keys present in the file but no longer found in the code (unused keys).
*   **Business Rules**:
    *   **Directory Constraints**: The same validation applies here: if `portal-dir` is used, `enterprise-dir` and `server-dir` must not be specified.

### 3. Clean Empty Translations
This workflow provides a utility to remove empty entries from translation files.

*   **Trigger**: User invokes the `clean` command (`CleanEmptyCmd`).
*   **Process**: The tool processes translation items and removes entries where the translation value is empty.

### 4. Check Empty Source Strings
This workflow allows the user to identify source strings in the codebase that are defined as empty.

*   **Trigger**: User invokes the `check-empty-src` command (`CheckEmptySrcCmd`).
*   **Process**: The tool scans the source strings to flag any instances where the source text is empty.

## Business Process Flows

### Extraction & Validation Flow
The core business logic revolves around the relationship between source directories and the output JSON file.

1.  **Initialization**: The user executes the tool via `main.go`, which delegates to the `commands` package.
2.  **Command Execution**: The `Run` function in `root.go` sets arguments and executes the specific command chain (e.g., `i18n extract`).
3.  **Source Processing**:
    *   The `extractSrcStrings` function traverses the file system.
    *   It resolves symbolic links using `resolveSymlink`.
    *   It filters out the `vendor` directory.
4.  **Data Handling**:
    *   Existing data is loaded via `getBaseFileSrcStrings`.
    *   New data is merged or validated against the old data.
5.  **Termination**: If any error occurs during these operations (e.g., invalid flags, IO errors), the tool returns an error to the CLI framework, resulting in an exit code of 1.

## Edge Cases and Error Handling
*   **Invalid Flag Parameters**: The tool explicitly checks for invalid flag parameters. Specifically, it enforces mutual exclusion between `portal-dir` and `enterprise-dir`/`server-dir`.
*   **File System Errors**: Standard Go error handling is used for file reading and JSON unmarshalling operations. Errors are returned to the CLI framework.
*   **Process Exit**: In `main.go`, if the command runner returns any error, the process terminates immediately with an exit status of 1.

## Common Usage Patterns
*   **Batch Processing**: The tool is designed to walk multiple directories (server, enterprise, model, plugin, portal) in a single execution to aggregate translation data.
*   **Contributor Workflows**: The specific logic to preserve `ent.` prefixed keys suggests a usage pattern where contributors working on specific features may not have access to the full enterprise source code, yet must ensure enterprise-specific keys are not deleted from the main translation file.


---

## Summary

# Use Cases Documentation: `tools/mmgotool`
