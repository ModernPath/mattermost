# Data Persistence

**Category:** data
**Status:** active
**Owner:** auto-detected

# Architectural Pattern: Data Persistence

## 1. What it is
The **Data Persistence** pattern in this codebase provides a centralized, abstracted interface for the long-term storage and retrieval of application state. Rather than allowing domain logic to interact directly with databases or file systems, this pattern encapsulates data access logic within a dedicated `Store` layer. It encompasses traditional relational data storage, binary file storage (via the `filestore` abstraction), and resilient execution layers to ensure data integrity across various subsystems like `channels` and `platform`.

## 2. How it works
The implementation is built on a layered architecture that separates the "what" (interfaces) from the "how" (implementations):

*   **Store Abstraction:** The core logic resides in `server/channels/store`, where interfaces define the contract for data operations. This allows the application to remain agnostic of the underlying database engine.
*   **Resilience via RetryLayer:** A specialized `RetryLayer` is wrapped around store operations. This mechanism automatically handles transient failures (e.g., connection timeouts or deadlocks), ensuring that data operations are robust without cluttering business logic with retry loops.
*   **File Storage Abstraction:** For non-relational data, the `filestore` provides a platform-agnostic layer for managing binary objects. This allows the system to switch between local disk storage and cloud-based providers (like S3) seamlessly.
*   **Caching Integration:** The `platform/services/cache` works alongside the persistence layer to reduce latency for frequently accessed data, acting as a high-speed buffer before hitting the primary storage.
*   **Testability:** The pattern heavily utilizes generated mocks (`storetest/mocks`), allowing developers to simulate complex database states and failure scenarios in unit tests without requiring a live database instance.

## 3. When to Use
*   **Domain Entity Management:** When saving core business objects (users, posts, channels) that must survive application restarts.
*   **Blob Storage:** When handling unstructured data like attachments or profile pictures through the `filestore`.
*   **High-Reliability Operations:** When performing critical updates where transient network or database issues could cause data loss (leveraging the `RetryLayer`).
*   **Cross-Subsystem Data Sharing:** When data needs to be consistently accessed by both the `platform` and `channels` layers.

## 4. When Not to Use
*   **Ephemeral State:** Avoid this pattern for transient UI states or short-lived session data that does not require durability; use the `cache` service directly instead.
*   **Pure Computational Logic:** Logic that transforms data without needing to persist the result should remain in the service layer to avoid unnecessary I/O overhead.
*   **High-Frequency Logging:** For high-volume telemetry or logs, standard persistence might be too heavy; specialized logging or streaming sinks are preferred.

## 5. Key Benefits
*   **Decoupling:** Domain logic is isolated from storage implementation details, making it easier to migrate or upgrade databases.
*   **Resilience:** The built-in `RetryLayer` significantly reduces "flaky" errors in distributed environments.
*   **Maintainability:** Centralizing data access in the `store` directory makes it easier to optimize queries and manage migrations in one place.
*   **Testability:** The clear separation of interfaces and the provision of mocks allow for comprehensive testing of edge cases (like storage failures) that are difficult to trigger in production.





## Adoptions (3)

### Platform Services

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

### Data Persistence Implementation in Platform Services

In the **Platform Services** subsystem of Mattermost, the **Data Persistence** pattern is implemented through a combination of specialized lifecycle managers and a unified file storage abstraction layer. The subsystem focuses on persisting binary assets, search indexes, and distributed system states across the Mattermost environment.

#### Implementation Approach
The implementation relies on the `filestore` abstraction layer to decouple application logic from the underlying storage medium (e.g., local disk vs. S3). Platform services utilize this layer to manage the CRUD lifecycle of non-relational data, such as brand images and search indexes. Additionally, the subsystem manages the persistence of cluster-wide state—such as node registration and "busy" flags—ensuring that system health and configuration remain consistent across high-availability deployments.

#### Key Files
- **`server/channels/app/brand.go`**: Manages the lifecycle of brand image files, implementing functions to save, retrieve, and delete binary data via the file storage interface.
- **`server/channels/app/platform/cluster_discovery.go`**: Handles the persistence of node metadata and heartbeat signals, which are critical for maintaining the state of the cluster discovery service.
- **`api/v4/source/bleve.yaml`**: Provides the interface for managing the persistence of search indexes, specifically defining the logic for purging Bleve indexes.
- **`server/channels/app/platform/busy.go`**: Implements the persistence and synchronization of the server's "busy" state, allowing the system to maintain a consistent operational status across all nodes in a cluster.

#### Notable Aspects
A significant design choice is the integration of persistence with **cluster synchronization**. Rather than treating persistence as a simple database operation, the subsystem ensures that state changes (like setting a "busy" flag or registering a cluster node) are propagated and persisted across the entire platform. Furthermore, the use of the `filestore` module overview suggests a highly modular approach where the platform can switch between storage providers without modifying the core business logic in `brand.go` or other service-level files.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/.encryption_metadata.json`
  - `/app/repos/org-20/mattermost_mattermost/files/AGENTS.CLOUD.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/bleve.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/ldap.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/CHANGELOG.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/CONTRIBUTING.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/enable-claude-docs.sh.enc`
  - `/app/repos/org-20/mattermost_mattermost/files/SECURITY.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/brand.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/busy.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/cluster.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/busy.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/busy_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/cluster_discovery.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/cluster_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/config.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/feature_flags.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/goroutines.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/license.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/license_test.go.enc`


### Channels Core

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Channels Core** subsystem of Mattermost, the **Data Persistence** pattern is implemented through a layered architecture that decouples API-driven requests from the underlying database operations. The subsystem utilizes a dedicated **Store layer** (located in `server/channels/store`) which provides an interface-driven abstraction for interacting with SQL databases (PostgreSQL/MySQL).

### Implementation Approach
The persistence flow begins at the **API layer** (`api4`), where HTTP handlers validate incoming data. These handlers call the **App layer** logic, which then invokes methods on the **Store interfaces**. This ensures that business logic remains agnostic of the specific database schema. The Store layer handles the mapping between Go structs and database rows, managing transactions, and executing optimized SQL queries. Configuration data follows a similar pattern but is handled via the `server/config` module, which supports both file-based and database-backed storage.

### Key Files
*   **`server/channels/store`**: The core directory defining storage interfaces and SQL implementations for all platform entities.
*   **`api4/channel_bookmark.go` & `api4/bot.go`**: These files implement the lifecycle management (CRUD) for specific resources, acting as the entry point for data that must be persisted.
*   **`api4/access_control.go`**: Manages the persistence of Attribute-Based Access Control (ABAC) policies and expressions.
*   **`server/config`**: Responsible for the persistence and hot-reloading of system-wide configuration settings.

### Notable Aspects
*   **Interface-Driven Design**: By using interfaces (validated via `storetest`), Mattermost can swap or mock the storage layer easily, facilitating high test coverage without requiring a live database for every unit test.
*   **Local Management**: Files like `bot_local.go` and `access_control_local.go` provide specialized persistence paths for local administrative actions (e.g., via the CLI), bypassing standard network-based authentication.
*   **Audit Persistence**: The inclusion of `audit_logging.go` indicates that persistence extends beyond state management to include immutable audit trails and certificate storage for security compliance.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/files/README.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/agents.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/api.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/audit_logging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_test.go.enc`


### E2E Testing

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **E2E Testing** subsystem of Mattermost, the **Data Persistence** pattern is implemented to ensure that test results, execution metadata, and visual artifacts (screenshots/videos) are preserved beyond the lifecycle of ephemeral test runners. The implementation follows a tiered approach: local file system buffering followed by remote persistence to cloud storage and a centralized dashboard.

### Implementation Approach
The subsystem captures execution data during and after test runs. Local persistence is managed through standardized directory structures defined in constants, where Cypress outputs raw results. Post-execution scripts then aggregate these results into unified reports. Long-term persistence is achieved by uploading these artifacts to **AWS S3** and registering test cycle outcomes in a specialized **Test Automation Dashboard**. This allows for historical analysis and debugging of failed tests that occurred in CI/CD pipelines.

### Key Files
- **`save_report.js`**: The primary orchestrator for data persistence; it aggregates test results, generates final reports, and triggers the upload of artifacts.
- **`utils/artifacts.js`**: Implements the `saveArtifacts` and `getFiles` functions, which handle the physical transfer of test data to **AWS S3** storage.
- **`run_test_cycle.js`**: Contains the `saveResult` logic, which ensures that the outcome of specific test cycles is recorded and persisted to the dashboard.
- **`utils/constants.js`**: Centralizes file system paths to ensure consistent local data persistence and retrieval across different utility scripts.
- **`generate_test_cycle.js`**: Persists the initial state of a test run by registering a new cycle in the external dashboard.

### Notable Aspects
A significant design choice is the decoupling of test execution from result persistence. By using a dedicated dashboard and S3 bucket, the system supports **parallelized execution** across multiple shards; each shard persists its own data locally, which is then consolidated and pushed to a remote source. This ensures that even if a specific runner fails or is terminated, the data collected up to that point can be recovered and analyzed.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/cypress.config.ts.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/generate_test_cycle.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/package.json.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/package-lock.json.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/README-Subpath.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/reporter-config.json.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/run_test_cycle.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/run_tests.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/save_report.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/tsconfig.json.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/artifacts.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/constants.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/dashboard.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/even_distribution.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/even_distribution.test.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/file.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/report.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/utils/webhook_utils.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/cypress/webhook_serve.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/e2e-tests/playwright/asset/index.ts.enc`


---
*Exported from ModernPath on 2026-03-24*
