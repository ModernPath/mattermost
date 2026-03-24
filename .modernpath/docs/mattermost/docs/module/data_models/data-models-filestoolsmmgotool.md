# Data Models: tools/mmgotool

**Tier:** module
**Angle:** data_models
**Target:** `tools/mmgotool`

---

# Data Models Documentation: `tools/mmgotool`

## Overview
The `tools/mmgotool` module is a command-line interface (CLI) tool focused on the management of internationalization (i18n) data within the codebase. From a data perspective, the module defines in-memory structures to represent translation entities and handles the persistence of this data via JSON file serialization (specifically `en.json`). It does not utilize a traditional database schema; instead, it relies on file-based storage and retrieval.

## Data Structures

The following data structures are explicitly defined within the module, primarily located in `tools/mmgotool/commands/i18n.go`.

### Domain Entities

#### `Translation`
*   **Location:** `tools/mmgotool/commands/i18n.go`
*   **Type:** Struct
*   **Description:** Represents a single translation entry.
*   **Attributes:**
    *   `ID`: The identifier for the translation key.
    *   `Translation Value`: The corresponding translated string or value.

#### `Item`
*   **Location:** `tools/mmgotool/commands/i18n.go`
*   **Type:** Struct
*   **Description:** Represents a translation item used for serialization or processing.
*   **Attributes:**
    *   `ID`: The identifier for the translation item.
    *   `Raw JSON Message`: The raw message content for the translation in JSON format.

### Infrastructure / Command Structures

The following structures are defined to support the CLI framework (Cobra) but are part of the module's structural data definition.

*   **`I18nCmd`**: The parent command group for internationalization operations.
*   **`ExtractCmd`**: Command definition for extracting translations.
*   **`CheckCmd`**: Command definition for checking translation discrepancies.
*   **`CheckEmptySrcCmd`**: Command definition for checking empty source strings.
*   **`CleanEmptyCmd`**: Command definition for cleaning empty translations.
*   **`RootCmd`**: The root command instance for the mmgotool CLI (defined in `tools/mmgotool/commands/root.go`).

## Persistence

The module employs a file-based persistence strategy using JSON format.

*   **Storage Format:** JSON
*   **Primary File:** `en.json` (The base translation file).
*   **Read Operations:**
    *   **Function:** `getBaseFileSrcStrings` (in `i18n.go`)
    *   **Behavior:** Reads the `en.json` file and unmarshals the content into a slice of `Translation` structs (`[]Translation`).
*   **Write Operations:**
    *   **Function:** `extractCmdF` (in `i18n.go`)
    *   **Behavior:** Orchestrates the extraction of strings and updates the `en.json` file.

## Data Validation

Validation logic is primarily applied to input parameters and workflow constraints rather than data schema integrity within the structs.

*   **Flag Validation:**
    *   **Location:** `extractCmdF`, `checkCmdF` (in `i18n.go`)
    *   **Rule:** If the `portal-dir` flag is specified, the `enterprise-dir` and `server-dir` flags must not be specified.
*   **Processing Constraints:**
    *   **Location:** `extractSrcStrings` (in `i18n.go`)
    *   **Rule:** The `vendor` directory is explicitly skipped during source string extraction walks.
*   **Workflow Logic:**
    *   **Location:** `extractCmdF` (in `i18n.go`)
    *   **Rule:** In contributor mode, translation keys prefixed with `ent.` (enterprise keys) are preserved even if not found in source code during extraction.

## Relationships and Dependencies

*   **Serialization Dependency:** The module utilizes the `encoding/json` package for marshaling and unmarshaling data between the `Translation`/`Item` structs and the JSON file.
*   **Internal Dependencies:** The `main.go` file delegates execution to the `commands` package, linking the entry point to the data handling logic defined in `i18n.go`.

## Exclusions

*   **Database Schemas:** No database schemas or migration files were detected in the provided analysis.
*   **Entity Relationships:** No explicit relational associations (e.g., foreign keys, belongs_to) were defined in the code.
*   **Caching:** No caching strategies were identified in the provided data.


---

## Summary

# Data Models Documentation: `tools/mmgotool`
