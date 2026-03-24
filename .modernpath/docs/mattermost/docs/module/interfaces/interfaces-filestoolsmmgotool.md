# Interfaces: tools/mmgotool

**Tier:** module
**Angle:** interfaces
**Target:** `tools/mmgotool`

---

# Interfaces Documentation: `tools/mmgotool`

## Overview
The `mmgotool` module is a Command Line Interface (CLI) utility designed for internationalization (i18n) management within the Mattermost codebase. It does not expose REST/GraphQL APIs, WebSocket endpoints, or network-based services. Instead, its interfaces are primarily focused on the CLI interaction layer, file system integration for reading/writing translation assets, and static analysis of Go source code via Abstract Syntax Tree (AST) parsing.

## Command Line Interface (CLI)

The module utilizes the `github.com/spf13/cobra` framework to define its command structure and argument handling.

### Entry Point
*   **Location:** `tools/mmgotool/main.go`
*   **Function:** `main`
*   **Behavior:** The entry point extracts command-line arguments (excluding the program name) and delegates execution to the `commands` package via `commands.Run`.
*   **Exit Codes:**
    *   `0`: Implicit success (standard Go behavior).
    *   `1`: Returned if the command runner returns a non-nil error.

### Root Command
*   **Location:** `tools/mmgotool/commands/root.go`
*   **Component:** `RootCmd`
*   **Function:** `Run`
*   **Behavior:** Sets the arguments for the root command and executes the command chain. Error handling is delegated to the Cobra framework's `Execute` method.

### I18n Subcommands
*   **Location:** `tools/mmgotool/commands/i18n.go`
*   **Parent Command:** `I18nCmd`
*   **Available Subcommands:**
    *   `ExtractCmd`: Extracts translation keys from source code into a base JSON file.
    *   `CheckCmd`: Checks for discrepancies between source code and existing translations.
    *   `CheckEmptySrcCmd`: Checks for empty source strings.
    *   `CleanEmptyCmd`: Cleans empty translation entries.

### Error Handling
*   **Mechanism:** Standard Go error handling patterns are used. Errors are returned to the CLI framework.
*   **Validation:** Explicit checks for invalid flag parameters are implemented (e.g., validating directory dependencies).

## File System & Data Integration

The module interacts directly with the file system to read source code and manage translation data.

### Data Formats
*   **Translation Files:** Uses JSON format (specifically `en.json`).
*   **Serialization:** Uses standard `encoding/json` for marshaling and unmarshaling.
*   **Data Structures:**
    *   `Translation`: Represents a single entry with an ID and translation value.
    *   `Item`: Represents a translation item with an ID and a raw JSON message.

### File Operations
*   **Reading:**
    *   **Function:** `getBaseFileSrcStrings` (in `i18n.go`)
    *   **Action:** Reads and unmarshals the base translation file (`en.json`) into memory.
*   **Writing:**
    *   **Function:** `extractCmdF` (in `i18n.go`)
    *   **Action:** Updates the `en.json` file with extracted strings.
*   **Traversal:**
    *   **Function:** `extractSrcStrings` (in `i18n.go`)
    *   **Action:** Walks through specified source directories to parse files.
    *   **Directories:** Scans `server`, `enterprise`, `model`, `plugin`, and `portal` directories.
    *   **Constraints:** Explicitly skips the `vendor` directory during traversal.

## Source Code Integration

The module integrates with the Go compiler toolchain to analyze source code statically.

### Protocol: AST Parsing
*   **Libraries:** `go/ast`, `go/parser`, `go/token`
*   **Function:** `extractSrcStrings`
*   **Behavior:** Parses Go source files to traverse the Abstract Syntax Tree (AST) and identify translation strings.
*   **Pattern:** Implements the Visitor Pattern during AST walking.

## External Dependencies

The module relies on the following external libraries for its interface functionality:

*   **`github.com/spf13/cobra`:** Used for the CLI framework, command definition, and argument parsing.
*   **Go Standard Library:**
    *   `encoding/json`: For data serialization.
    *   `os`: For file system access and process exit.
    *   `path/filepath`: For path manipulation and walking.
    *   `go/ast`, `go/parser`, `go/token`: For source code analysis.


---

## Summary

# Interfaces Documentation: `tools/mmgotool`
