# Overview: tools/mmgotool

**Tier:** module
**Angle:** overview
**Target:** `tools/mmgotool`

---

# Overview: mmgotool

## Executive Summary

The `mmgotool` module is a command-line utility designed to facilitate the management of internationalization (i18n) within the Mattermost codebase. It addresses the operational challenge of maintaining consistency between source code and translation files by automating the extraction, validation, and cleanup of translation strings. The tool provides value by ensuring that translation keys used in the application are accurately reflected in the base translation files, while also identifying discrepancies and removing obsolete entries.

By automating these processes, the module reduces the manual effort required to keep localization assets synchronized across a complex codebase containing multiple source directories (server, enterprise, model, plugin, and portal). It serves as a critical component in the Platform Services subsystem's tooling suite, enabling efficient handling of linguistic data and supporting specific workflows such as contributor modes.

## Business Purpose and Goals

The primary business purpose of this module is to provide a standardized mechanism for extracting, checking, and cleaning internationalization translation keys. Its specific goals are:

*   To automate the synchronization of translation strings found in Go source code with the corresponding JSON translation files.
*   To validate the integrity of translation data by identifying missing keys in source code or unused keys in translation files.
*   To maintain the hygiene of translation files by removing empty or obsolete entries.

## Key Capabilities and Features

Based on the implemented code, the module provides the following capabilities:

*   **Translation Extraction:** Automatically scans specified source directories to identify translation keys and updates the base English JSON file (`en.json`) with the extracted data.
*   **Discrepancy Checking:** Compares the translation keys present in the source code against those in the base translation file to identify missing keys (keys in code but not in translations) and unused keys (keys in translations but not in code).
*   **Data Cleaning:** Identifies and cleans empty translation entries from the translation files.
*   **Multi-Directory Scanning:** Capable of walking through multiple distinct source directories, including server, enterprise, model, plugin, and portal folders.
*   **Contributor Mode Support:** Includes logic to preserve specific enterprise-prefixed translation keys (e.g., `ent.`) during extraction operations, even if they are not currently found in the source code.
*   **Dynamic String Handling:** Includes logic to handle dynamically generated strings and excludes vendor directories from scans.

## Target Audience/Users

*   **Developers and Contributors:** The module explicitly includes logic for "contributor modes," indicating it is intended for use by both core developers and external contributors managing translation assets within the Mattermost development ecosystem.

## Business Domain Context

This module operates within the **Platform Services** subsystem of the Mattermost platform. It functions specifically within the **Localization and Internationalization (L10n/i18n)** domain, managing the textual assets required to support multiple languages. The tool interacts directly with the source code of various platform components (Server, Enterprise, Portal) to ensure that the user-facing text remains consistent and translatable.

## High-Level Architecture

The module follows a hierarchical command structure typical of CLI applications:

```text
[CLI User]
    |
    v
[Entry Point (main.go)]
    | (Bootstraps application, handles exit codes)
    v
[Root Command (root.go)]
    | (Defines top-level tool context and help)
    v
[I18n Command Suite (i18n.go)]
    | (Implements extraction, checking, and cleaning logic)
    v
[Source Code & Translation Files]
```

## Technology Stack Summary

*   **Language:** Go
*   **CLI Framework:** Cobra (`github.com/spf13/cobra`)
*   **Code Analysis:** Go Abstract Syntax Tree (AST) parsing (`go/ast`, `go/parser`)
*   **Data Serialization:** JSON (`encoding/json`)

## Key Metrics

*   **Total Lines of Code:** 789
*   **Number of Files:** 3
*   **Module Type:** Entry Point
*   **Importance Score:** 10.2


---

## Summary

# Overview: mmgotool
