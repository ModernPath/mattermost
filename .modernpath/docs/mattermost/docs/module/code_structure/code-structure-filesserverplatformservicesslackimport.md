# Code Structure: server/platform/services/slackimport

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/slackimport`

---

# Code Structure Documentation: `server/platform/services/slackimport`

## Overview
The `slackimport` module is a standard service within the **Platform Services** subsystem. Its primary architectural role is to orchestrate the ingestion, parsing, and transformation of Slack export data (ZIP format) into Mattermost-compatible entities. The module follows a service-layer pattern with a heavy emphasis on dependency injection for side effects and a regex-driven data transformation pipeline.

## Directory and File Organization

The module consists of five Go files, organized by functional responsibility:

- **`slackimport.go`**: The core service layer. It defines the main `SlackImporter` struct, the dependency injection `Actions` struct, and the high-level workflow for processing ZIP archives.
- **`converters.go`**: Contains the data transformation logic. It focuses on converting Slack-specific syntax (timestamps, mentions, and markup) into Mattermost Markdown using regular expressions.
- **`parsers.go`**: Handles low-level JSON deserialization. It provides utility functions to read JSON streams and unmarshal them into internal Slack data structures.
- **`slackimport_test.go`**: Comprehensive unit and integration tests, utilizing table-driven patterns and mocks.
- **`main_test.go`**: Test entry point that manages the execution environment (e.g., working directory setup) for the package.

## Key Components and Responsibilities

### 1. Service Orchestrator (`SlackImporter`)
Defined in `slackimport.go`, this is the primary entry point for the module.
- **`SlackImporter` (struct)**: Holds the configuration, store references, and the `Actions` callback set.
- **`Actions` (struct)**: A dependency injection container providing function signatures for side effects such as creating users, creating channels, and uploading files. This decouples the import logic from the specific implementations of the Mattermost server.
- **`SlackImport()` (function)**: The main execution method that coordinates reading the ZIP, parsing metadata (channels, users), and iterating through post files.

### 2. Data Models (Internal Slack Entities)
The module defines several internal structs to represent Slack's data schema during the intermediate phase of import:
- **`slackUser`**: Represents user identity and profile data.
- **`slackChannel`**: Represents public/private channels and DMs, including metadata like purpose and topic.
- **`slackPost`**: Represents messages, including attachments and bot information.
- **`slackFile`**: Represents file attachments within posts.
- **`slackComment`**: Represents comments on Slack posts.

### 3. Transformation Pipeline
Located in `converters.go`, this component implements a "Data Transformation Pipeline" pattern:
- **Regex-based Replacement**: Functions like `slackConvertUserMentions` and `slackConvertPostsMarkup` use pre-defined regular expressions to find Slack-specific syntax (e.g., `<@U123>`, `&gt;`) and replace it with Mattermost equivalents.
- **Sanitization**: `slackConvertChannelName` ensures Slack channel names conform to Mattermost's validation rules (regex: `^[a-zA-Z0-9\-_]+$`).

### 4. JSON Parsers
Located in `parsers.go`, these functions provide resilient stream parsing:
- **`slackParseChannels`**, **`slackParseUsers`**, **`slackParsePosts`**: These functions decode JSON from `io.Reader` sources. They are designed to log warnings via `mlog` and return partial data rather than failing hard on individual record anomalies.

## Dependency Graph

```mermaid
graph TD
    subgraph Internal_Mattermost
        M_Model[github.com/mattermost/mattermost/server/public/model]
        M_MLog[github.com/mattermost/mattermost/server/public/shared/mlog]
        M_Store[github.com/mattermost/mattermost/server/v8/channels/store]
        M_Request[github.com/mattermost/mattermost/server/public/shared/request]
    end

    subgraph SlackImport_Module
        SI_Main[slackimport.go]
        SI_Conv[converters.go]
        SI_Pars[parsers.go]
    end

    subgraph Runtime
        RT_Zip[archive/zip]
        RT_Regexp[regexp]
        RT_JSON[encoding/json]
    end

    SI_Main --> SI_Conv
    SI_Main --> SI_Pars
    SI_Main --> M_Model
    SI_Main --> M_MLog
    SI_Main --> RT_Zip
    
    SI_Conv --> RT_Regexp
    SI_Conv --> M_MLog
    
    SI_Pars --> RT_JSON
    SI_Pars --> M_MLog
```

## Code Patterns and Architectural Decisions

### Dependency Injection (Actions Struct)
The module uses an `Actions` struct to abstract side effects. This allows the `SlackImporter` to trigger complex workflows (like `slackAddUsers`) without being tightly coupled to the underlying database or file storage implementation.

### Resilient Parsing
The parsers in `parsers.go` and the import logic in `slackimport.go` prioritize partial success. For example, if a user record lacks an email, the system generates a placeholder (`username@example.com`) rather than aborting the entire import.

### Resource Constraints
The module implements explicit constraints to prevent resource exhaustion:
- **`slackImportMaxFileSize`**: Hardcoded limit of 70MB for individual files within the ZIP.
- **Limited Readers**: Uses `io.LimitReader` when processing files to ensure memory safety.

### Testing Infrastructure
- **Table-Driven Tests**: Used extensively in `slackimport_test.go` for validating regex conversions and sanitization logic.
- **Mocking**: Utilizes `testify/mock` and generated mocks (e.g., `storetest/mocks`) to simulate store interactions during the import workflow.
- **Environment Management**: `main_test.go` uses `TestMain` to ensure the working directory is set to the project root, allowing tests to resolve relative paths for test fixtures.

## External Dependencies
The module relies on the following standard library and external packages:
- **Standard Library**: `archive/zip` (ZIP processing), `regexp` (text transformation), `encoding/json` (data parsing), `unicode/utf8` (string manipulation).
- **External**: `github.com/stretchr/testify` (Assertion and Mocking framework for tests).
- **Internal**: Heavy reliance on `server/public/model` for Mattermost entity definitions and `server/public/shared/mlog` for structured logging.


---

## Summary

# Code Structure Documentation: `server/platform/services/slackimport`
