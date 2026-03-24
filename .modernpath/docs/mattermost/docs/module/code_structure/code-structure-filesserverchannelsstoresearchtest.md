# Code Structure: server/channels/store/searchtest

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store/searchtest`

---

# Code Structure Documentation: `server/channels/store/searchtest`

## Overview
The `searchtest` module is a specialized component within the **Data Access Layer** designed to provide a comprehensive, engine-agnostic integration test suite for search functionality. It validates the search capabilities of various store interfaces (Users, Posts, Channels, and FileInfo) across different database backends, primarily PostgreSQL and Elasticsearch.

The module is organized around a central helper utility and entity-specific "layer" files that implement exhaustive test cases using table-driven patterns.

## Directory & File Organization

The module consists of six files, organized by the specific store interface they validate:

| File | Responsibility |
| :--- | :--- |
| `helper.go` | Provides `SearchTestHelper` for lifecycle management of test fixtures (Teams, Users, Channels, Posts). |
| `post_layer.go` | Integration tests for the `Post` store search, including boolean operators and pagination. |
| `user_layer.go` | Integration tests for the `User` store search and autocomplete functionality. |
| `channel_layer.go` | Integration tests for the `Channel` store search and autocomplete. |
| `file_info_layer.go` | Integration tests for the `FileInfo` store search, covering attachments and metadata. |
| `cjk_plugins.go` | Specialized tests for Chinese, Japanese, and Korean (CJK) linguistic search analysis. |

## Key Components & Responsibilities

### SearchTestHelper (`helper.go`)
This is the core utility struct used across all test files to maintain state and manage database fixtures.
- **State Management**: Holds references to created `model.Team`, `model.User`, and `model.Channel` entities to ensure clean teardown.
- **Fixture Lifecycle**:
    - `SetupBasicFixtures()`: Initializes a standard environment with teams, users, and various channel types (open, private, deleted).
    - `CleanFixtures()`: Removes all entities created during the test run to ensure isolation.
- **Entity Creation**: Provides private and public helpers like `createPost`, `createDirectChannel`, `createBot`, and `createFileInfoModel` to reduce boilerplate in individual test cases.

### Search Test Suites
Each entity file (Post, User, Channel, FileInfo) follows a consistent structural pattern:
1.  **Test Runner**: An exported function (e.g., `TestSearchPostStore`) that initializes the `SearchTestHelper`.
2.  **Test Definitions**: A slice of structs (e.g., `searchPostStoreTests`) defining test names, the function to execute, and engine-specific tags (e.g., "postgres", "elasticsearch").
3.  **Sub-tests**: Private functions (e.g., `testSearchPostsIncludingDMs`) that perform the actual assertions using `testify/require`.

### CJK Linguistic Analysis (`cjk_plugins.go`)
Focuses on validating specialized search analyzers:
- **Nori**: Korean morphological analysis and wildcard matching.
- **Kuromoji**: Japanese conjugation and infinitive matching (e.g., matching '食べる' to '食べました').
- **SmartCN**: Chinese segmentation and wildcard support.

## Code Patterns & Architectural Decisions

### Table-Driven Integration Testing
The module heavily utilizes table-driven tests to manage high-complexity search scenarios. This is evidenced by the `searchTest` struct in `post_layer.go` and similar slice structures in other files.
```go
// Example of the pattern found in the data
type searchTest struct {
    Name string
    Fn   func(*testing.T, *SearchTestHelper)
    Tags []string
    Skip bool
}
```

### Engine-Specific Parameterization
Tests are designed to be parameterized, allowing the same logic to be validated against different search engines. Files like `channel_layer.go` contain specific variations for "Postgres" vs. "Elasticsearch" to account for implementation differences in how these engines handle special characters or case-insensitivity.

### Resource Isolation
The `SearchTestHelper` implements a strict setup/teardown pattern. Every test suite calls `CleanFixtures()` to ensure that data from one test does not pollute the search index of another, which is critical for search testing where indexing latency or stale data can cause flakiness.

## Dependency Graph

```mermaid
graph TD
    subgraph "searchtest Module"
        H[helper.go: SearchTestHelper]
        PL[post_layer.go]
        UL[user_layer.go]
        CL[channel_layer.go]
        FL[file_info_layer.go]
        CJK[cjk_plugins.go]
    end

    subgraph "Internal Dependencies"
        M[server/public/model]
        S[server/v8/channels/store]
        R[server/public/shared/request]
    end

    subgraph "External Dependencies"
        T[github.com/stretchr/testify/require]
        A[github.com/stretchr/testify/assert]
        P[github.com/pkg/errors]
    end

    PL --> H
    UL --> H
    CL --> H
    FL --> H
    CJK --> H

    H --> M
    H --> S
    H --> R
    
    PL --> T
    UL --> T
    CL --> T
    FL --> T
    H --> A
```

## External Dependencies
- **github.com/stretchr/testify**: Used for assertions (`assert`) and immediate test termination (`require`) when setup fails.
- **github.com/pkg/errors**: Used within the helper for error wrapping during fixture creation.
- **Standard Library**:
    - `testing`: Core test runner.
    - `time`: Used for date-based filtering tests in `file_info_layer.go`.
    - `strconv`: Used for generating unique identifiers in `helper.go`.

## Data Structures
- **`SearchTestHelper` (Struct)**: Contains the store interface and slices of pointers to `model.Team`, `model.User`, and `model.Channel`.
- **`searchPostStoreTests`, `searchUserStoreTests`, etc. (Slices)**: Collections of test metadata used by the main runners to execute sub-tests dynamically.


---

## Summary

# Code Structure Documentation: `server/channels/store/searchtest`
