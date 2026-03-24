# Code Structure: tools/mmgotool

**Tier:** module
**Angle:** code_structure
**Target:** `tools/mmgotool`

---

# Code Structure Documentation: `tools/mmgotool`

## Module Overview
The `mmgotool` module is a Go-based CLI tool structured as a standard executable entry point delegating to an internal command package. It utilizes the `cobra` framework for command-line interface management. The architecture follows a delegation pattern where the `main` package handles process lifecycle and argument extraction, while the `commands` package encapsulates the specific command logic, including AST parsing and file system operations for internationalization (i18n) management.

## Directory Structure
The module consists of a root directory containing the entry point and a subdirectory for command definitions.

```text
tools/mmgotool/
├── main.go
└── commands/
    ├── root.go
    └── i18n.go
```

### File Breakdown
*   **`main.go`**: The application bootstrap. Contains the `main` function to initialize the process and delegate execution.
*   **`commands/root.go`**: Defines the root `cobra` command structure for the CLI.
*   **`commands/i18n.go`**: Contains the implementation of the `i18n` command suite, including extraction, checking, and cleaning logic.

## Architectural Patterns

### Delegation Pattern
The application entry point in `main.go` does not contain business logic. Instead, it extracts command-line arguments and invokes the `Run` function exported by the `commands` package.

### Command Pattern
The module utilizes the `cobra` library to define a hierarchy of command objects:
*   **Root Command**: Defined in `commands/root.go`.
*   **Subcommands**: The `i18n` group (defined in `commands/i18n.go`) contains specific subcommands (`extract`, `check`, `clean`) implemented as distinct command structures (`ExtractCmd`, `CheckCmd`, `CleanEmptyCmd`).

### Visitor Pattern (AST Walking)
The `i18n.go` file employs AST walking to traverse source code directories. It uses the `go/ast`, `go/parser`, and `go/token` packages to inspect Go source files and extract translation strings.

## Key Components

### `main.go`
*   **Function**: `main`
*   **Responsibility**: Serves as the process entry point. It passes `os.Args[1:]` to the `commands.Run` function and handles process termination (exit code 1 on error).

### `commands/root.go`
*   **Struct**: `RootCmd`
*   **Function**: `Run`
*   **Responsibility**: Initializes the root `cobra` command with usage descriptions (Short/Long) and executes the command chain using the provided arguments.

### `commands/i18n.go`
This file contains the majority of the module's logic (750 lines).

*   **Structs**:
    *   `I18nCmd`: Parent command for the i18n suite.
    *   `ExtractCmd`: Command for extracting translation keys.
    *   `CheckCmd`: Command for checking translation discrepancies.
    *   `CheckEmptySrcCmd`: Command for checking empty source strings.
    *   `CleanEmptyCmd`: Command for cleaning empty translation entries.
    *   `Translation`: Represents a translation entry (ID and value).
    *   `Item`: Represents a translation item with raw JSON message.

*   **Key Functions**:
    *   `extractCmdF`: Handler for the extract command; orchestrates string extraction and JSON updates.
    *   `checkCmdF`: Handler for the check command; compares source strings against translation files.
    *   `extractSrcStrings`: Walks source directories (skipping `vendor`) to find translation keys.
    *   `getBaseFileSrcStrings`: Unmarshals the base translation file (`en.json`).
    *   `resolveSymlink`: Resolves symbolic file links.

## Dependency Graph

### Internal Dependencies
*   `main.go` imports `github.com/mattermost/mattermost/tools/mmgotool/commands`.

### External Dependencies
*   **`github.com/spf13/cobra`**: Used in `commands/root.go` and `commands/i18n.go` for CLI framework scaffolding.

### Runtime Dependencies (Standard Library)
*   **`commands/i18n.go`**: Relies heavily on `go/ast`, `go/parser`, `go/token` for code analysis, and `encoding/json` for data serialization. Also uses `os`, `path/filepath`, `io`, `bufio`, `log`, `sort`, `strings`, `strconv`.
*   **`main.go`**: Uses `os` for argument handling and exit codes.

## Entry Points
1.  **Process Entry**: `main` function in `main.go`.
2.  **Command Entry**: `Run` function in `commands/root.go`.

## Code Organization Details

### Command Registration
The `commands` package aggregates command definitions. While the specific registration code isn't explicitly detailed in the summary, the presence of `I18nCmd`, `RootCmd`, and the use of `cobra` implies a structure where subcommands are attached to the root or parent commands.

### Data Handling
*   **Input**: Source directories (server, enterprise, model, plugin, portal) and base translation files (`en.json`).
*   **Output**: JSON translation files.
*   **Validation**: Explicit logic exists in `i18n.go` to validate flag parameters (e.g., if `portal-dir` is set, `enterprise-dir` and `server-dir` must not be set).

### Constraint Logic
*   **Vendor Exclusion**: The `extractSrcStrings` function explicitly excludes the `vendor` directory during file system walks.
*   **Contributor Mode**: The `extractCmdF` function contains logic to preserve enterprise-prefixed keys (`ent.`) in contributor mode.

## Mermaid Diagram

```mermaid
graph TD
    subgraph "Main Package"
        MAIN[main.go]
        MAIN_FUNC[main function]
    end

    subgraph "Commands Package"
        ROOT[root.go]
        ROOT_CMD[RootCmd]
        ROOT_RUN[Run function]

        I18N[i18n.go]
        I18N_CMD[I18nCmd]
        EXTRACT_CMD[ExtractCmd]
        CHECK_CMD[CheckCmd]
        CLEAN_CMD[CleanEmptyCmd]
        
        EXTRACT_LOGIC[extractCmdF / extractSrcStrings]
        CHECK_LOGIC[checkCmdF]
    end

    MAIN_FUNC -->|imports| ROOT
    MAIN_FUNC -->|calls| ROOT_RUN
    
    ROOT_RUN -->|executes| ROOT_CMD
    ROOT_CMD -->|contains| I18N_CMD
    I18N_CMD -->|contains| EXTRACT_CMD
    I18N_CMD -->|contains| CHECK_CMD
    I18N_CMD -->|contains| CLEAN_CMD

    EXTRACT_CMD -->|handled by| EXTRACT_LOGIC
    CHECK_CMD -->|handled by| CHECK_LOGIC

    EXTRACT_LOGIC -->|uses| AST_PARSER[go/ast, go/parser]
    EXTRACT_LOGIC -->|uses| JSON_LIB[encoding/json]
```


---

## Summary

# Code Structure Documentation: `tools/mmgotool`
