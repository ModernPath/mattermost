# Test Doubles / Mock Stores

**Category:** testing
**Status:** active
**Owner:** auto-discovered

# Architectural Pattern: Test Doubles / Mock Stores

## What it is
The **Test Doubles / Mock Stores** pattern is a testing strategy used to decouple business logic from the persistence layer. In this codebase, it involves creating simulated versions of the Data Access Layer (DAL) interfaces—specifically the `Store` and its sub-interfaces (e.g., `ChannelStore`, `PostStore`, `UserStore`). By substituting a real database connection with these mocks, developers can verify the behavior of the application layer in total isolation.

## How it works
The pattern is implemented through a combination of interface definitions and automated mock generation:
- **Interface Substitution:** The application logic interacts with the `store.Store` interface rather than concrete SQL implementations. During testing, a mock implementation from the `storetest/mocks` directory is injected into the service or app component.
- **Mock Generation:** The codebase utilizes tools (typically `mockery`) to generate mock objects located in `server/channels/store/storetest/mocks`. These objects allow tests to set expectations on method calls, inspect passed arguments, and define specific return values or errors.
- **State Simulation:** Unlike a real database, these mocks are stateless by default. Tests explicitly define the "stubbed" response (e.g., `mockStore.On("Get").Return(myUser, nil)`), allowing the developer to simulate any database state without complex setup scripts.
- **Reusable Test Suites:** The `storetest` package also contains shared test logic that can be run against different concrete implementations (PostgreSQL vs. MySQL) to ensure they adhere to the same interface contract.

## When to Use
- **Unit Testing Business Logic:** When testing functions in the `app` or `service` layers that perform data transformation or validation and only rely on the store for data retrieval/persistence.
- **Error Path Simulation:** To verify how the system handles database-level failures, such as connection timeouts, constraint violations, or "record not found" errors, which are difficult to trigger reliably with a live database.
- **CI/CD Pipelines:** In environments where spinning up a full database instance is resource-intensive or slows down the feedback loop.

## When Not to Use
- **Integration Testing:** When the goal is to validate actual SQL query syntax, database schema migrations, or complex join logic.
- **Testing Transactional Integrity:** Mocks often struggle to accurately simulate complex transaction isolation levels or row-level locking behaviors.
- **Performance Benchmarking:** Mock stores return data almost instantaneously and do not reflect the latency or throughput characteristics of a real SQL engine.

## Key Benefits
- **Execution Speed:** Tests using mocks run in milliseconds, as they avoid the overhead of network I/O, disk writes, and database schema initialization.
- **Determinism:** By eliminating external dependencies, tests become less "flaky." They are not affected by shared database state or environmental configuration issues.
- **Architectural Decoupling:** This pattern enforces a strict separation of concerns, ensuring that the business logic remains agnostic of the underlying storage engine.
- **Granular Control:** Developers can test edge cases by forcing the mock to return specific, malformed, or unexpected data structures that might be hard to produce in a live database.





## Adoptions (1)

### Data Access Layer

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

### Implementation Summary: Test Doubles / Mock Stores in the Data Access Layer

The Data Access Layer in Mattermost implements the **Test Doubles / Mock Stores** pattern by providing a comprehensive, interface-driven mocking infrastructure within the `store/storetest` package. This allows the business logic (App layer) to be tested without a live SQL database, significantly increasing test execution speed and isolation.

#### Implementation Approach
The implementation relies on a hierarchical interface structure. The primary `store.Store` interface acts as a registry for over 40 domain-specific sub-interfaces (e.g., `ChannelStore`, `UserStore`). To facilitate testing, Mattermost uses **mockery** to auto-generate mocks based on the `testify/mock` framework. These mocks are then aggregated into a central `storetest.Store` struct that fulfills the entire `store.Store` contract. Developers can inject this mock store into the application and define expected behaviors, arguments, and return values for specific database operations.

#### Key Files
- **`storetest/store.go`**: The central coordinator that embeds approximately 40+ mock implementations (e.g., `TeamStore`, `UserStore`). It provides the getter methods (e.g., `Channel()`, `Bot()`) required to satisfy the main interface and includes no-op implementations for lifecycle methods like `Close` and `DropAllTables`.
- **`storetest/mocks/Store.go`**: An auto-generated mock of the aggregate `Store` interface, allowing for high-level orchestration of sub-store retrieval.
- **`storetest/mocks/SystemStore.go`**: A specific example of a generated mock (via mockery v2) that handles system-level configuration and properties, supporting both standard and context-aware (`GetWithContext`) operations.
- **`app/password/hashers/hashers_dev.go`**: Implements a "Fast Test Hasher" double, allowing tests to bypass production-strength BCrypt hashing to improve performance.

#### Notable Aspects
- **Granular Mocking**: Instead of mocking the entire database, the architecture allows for fine-grained control over specific domain stores, enabling precise fault injection and state simulation.
- **Context-Aware Routing**: The mocks are designed to handle `context.Context` parameters, mirroring the production store's ability to manage master/read-replica routing via the `WithMaster` helper.
- **Lifecycle Safety**: By providing no-op implementations for destructive methods like `DropAllTables`, the mock store ensures that unit tests remain safe and do not inadvertently interact with any existing local development databases.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/password/hashers/bcrypt_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/password/hashers/hashers_dev.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/plugin_db_driver_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/constants.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/context.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/context_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/doc.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/errors.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/errors_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/layer_generators/main.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/autotranslation_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/channel_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/content_flagging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/emoji_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/emoji_layer_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/file_info_layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/file_info_layer_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/layer.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/layer_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/store/localcachelayer/main_test.go.enc`


---
*Exported from ModernPath on 2026-03-24*
