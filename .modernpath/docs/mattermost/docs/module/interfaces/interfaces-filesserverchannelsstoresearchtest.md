# Interfaces: server/channels/store/searchtest

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/searchtest`

---

# Interfaces Documentation: `server/channels/store/searchtest`

## Overview
This module serves as a comprehensive test suite and integration harness for the Data Access Layer's search interfaces within the Mattermost server. It does not expose external APIs (REST/GraphQL) but provides a programmatic interface to validate the behavior and correctness of the `store` package's search capabilities across different database backends (Postgres and Elasticsearch).

The module acts as a client of the `store.Store` interface, defining a set of behavioral contracts that the search implementation must satisfy, including handling of complex queries, special characters, multi-language support (CJK), and filtering logic.

## Key Interfaces

### Test Fixture Helper (`SearchTestHelper`)
Located in `helper.go`, this struct provides a lifecycle management interface for creating and isolating test data required for search validation.

**Public Methods:**
*   `SetupBasicFixtures`: Initializes the test environment with standard data (teams, users, channels). Returns `error`.
*   `CleanFixtures`: Removes all test data created during the test to ensure isolation. Returns `error`.

**Private Helper Methods (Internal to the test interface):**
*   `createTeam`, `deleteTeam`: Manages team entities.
*   `createUser`, `createGuest`, `deleteUser`, `deleteBotUser`: Manages user entities.
*   `createBot`, `deleteBot`: Manages bot entities.
*   `createChannel`, `createDirectChannel`, `createGroupChannel`, `deleteChannel`: Manages channel entities.
*   `createPost`, `createPostModel`: Manages post entities.
*   `createFileInfoModel`: Constructs file info structures.

### Test Entry Points
The module exposes exported test functions that serve as the primary interface for running specific search validation suites. These functions utilize the Go `testing` protocol.

*   `TestSearchFileInfoStore` (in `file_info_layer.go`): Entry point for FileInfo search tests.
*   `TestSearchUserStore` (in `user_layer.go`): Entry point for User search and autocomplete tests.
*   `TestSearchPostStoreEnabledCJK` (in `cjk_plugins.go`): Entry point for CJK (Chinese, Japanese, Korean) language search tests.
*   `TestSearchPostStore` (in `post_layer.go`): Entry point for Post search tests.
*   `TestSearchChannelStore` (in `channel_layer.go`): Entry point for Channel search and autocomplete tests.

## Integration Points

### Data Store Integration
The module integrates directly with the `github.com/mattermost/mattermost/server/v8/channels/store` package. It acts as a validation layer for the store's search methods, ensuring they adhere to business rules regarding indexing and retrieval.

### Search Engine Backends
The tests are designed to run against and validate specific search engine implementations. The analysis data indicates integration with:
*   **PostgreSQL**: Validated via specific test cases (e.g., `testAutocompleteChannelByNamePostgres`).
*   **Elasticsearch**: Validated via specific test cases (e.g., `testAutocompleteChannelByName`) and CJK analyzer tests (Nori, Kuromoji, SmartCN).

### Model Layer
The module relies on `github.com/mattermost/mattermost/server/public/model` for data structure definitions (`model.User`, `model.Post`, `model.Channel`, `model.FileInfo`, `model.Bot`) used to construct test queries and assert results.

## Behavioral Contracts (Validated Interfaces)
The following behaviors are explicitly tested and defined as requirements for the underlying store search interface:

*   **General Search Behavior:**
    *   Case-insensitive search.
    *   Empty search terms returning all accessible items (Users, Channels).
    *   Pagination support.
    *   Handling of special characters (dots, hyphens, underscores, slashes, percentage signs).
    *   Support for non-Latin characters (Korean, Chinese, Japanese).

*   **Advanced Query Features:**
    *   **Boolean Operators:** Support for AND/OR logic.
    *   **Wildcards:** Support for trailing wildcards (`text*`); explicit rejection of preceding wildcards or standalone wildcards.
    *   **Exact Phrases:** Matching phrases enclosed in quotes.
    *   **Stemming:** Matching word variations (e.g., conjugated verbs).
    *   **Date Filtering:** Filtering results before, after, or on specific dates.

*   **Entity-Specific Logic:**
    *   **Files:** Inclusion of files from DMs/GMs; exclusion of files not attached to posts; removal from index upon post deletion.
    *   **Users:** Autocomplete by username, nickname, first/last name; filtering by role or team; handling of inactive users.
    *   **Channels:** Autocomplete by name or display name; inclusion of archived channels.
    *   **Posts:** Inclusion of DMs; hashtag support.

## Dependencies

### Internal
*   `github.com/mattermost/mattermost/server/v8/channels/store`: The primary interface under test.
*   `github.com/mattermost/mattermost/server/public/model`: Data models.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context handling.

### External
*   `github.com/stretchr/testify/require`: Assertion library used to enforce interface contracts during testing.
*   `github.com/pkg/errors`: Error handling.

### Runtime
*   `testing`: Standard Go testing framework protocol.
*   `time`: Timestamp handling for date filtering tests.
*   `strconv`: String conversion utilities.

## Usage Patterns

### Table-Driven Testing
The module employs a table-driven test pattern to validate multiple search scenarios against the store interface. Tests are defined in slices (e.g., `searchFileInfoStoreTests`, `searchUserStoreTests`) containing structs with test names, execution functions, and tags for specific search engines.

### Fixture Lifecycle
Tests follow a strict setup/teardown pattern:
1.  **Setup:** `SearchTestHelper.SetupBasicFixtures` is called to populate the store with test data.
2.  **Execution:** Specific search queries are executed against the store.
3.  **Assertion:** Results are compared against expected outcomes using `require.NoError`.
4.  **Teardown:** `SearchTestHelper.CleanFixtures` is called to purge data.

### Parameterized Engine Execution
Test functions include logic to skip or execute specific test cases based on the configured search engine (Postgres vs. Elasticsearch), ensuring the store interface behaves consistently across different backends or correctly utilizes backend-specific features (like CJK analyzers).


---

## Summary

# Interfaces Documentation: `server/channels/store/searchtest`
