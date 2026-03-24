# File Storage

**Category:** infrastructure
**Status:** active
**Owner:** auto-detected

# Architectural Pattern: File Storage

## What it is
The **File Storage** pattern in this codebase serves as a provider-agnostic infrastructure layer designed to decouple application logic from physical data persistence. Located primarily within `platform/shared/filestore`, it provides a unified interface for managing binary large objects (BLOBs), such as user attachments, profile images, and system exports. By abstracting the underlying storage medium, the system can support multiple backends (e.g., Local Filesystem, Amazon S3, or MinIO) without modifying the business logic.

## How it works
The pattern is implemented through a layered approach that emphasizes resilience and abstraction:

1.  **Abstraction Layer (`shared/filestore`):** Defines the core `FileBackend` interface. This interface standardizes operations like `ReadFile`, `WriteFile`, `MoveFile`, and `ListDirectory`.
2.  **Retry Layer (`channels/store/retrylayer`):** A specialized wrapper that sits between the application and the storage driver. It intercepts transient failures (such as network timeouts or temporary provider outages) and applies retry logic, ensuring high availability and system robustness.
3.  **Metadata Management (`channels/store`):** While the `filestore` handles the raw bytes, the `store` layer manages the associated metadata (file paths, MIME types, sizes, and ownership) within the primary database. This ensures that file references remain consistent even if the physical storage backend changes.
4.  **Service Integration:** Higher-level services, such as the `imageproxy`, consume this pattern to store and retrieve transformed assets. This allows the proxy to cache processed images efficiently using the same infrastructure as standard file uploads.
5.  **Testability:** The pattern includes a robust mocking framework (`storetest/mocks`), allowing developers to simulate storage failures, disk-full scenarios, or latency without requiring actual cloud credentials or local disk access.

## When to Use
*   **User-Generated Content:** When storing attachments, avatars, or team icons that require durable persistence.
*   **System Assets:** For storing large, generated files like data exports, logs, or automated backups.
*   **Caching Large Objects:** When services (like the Image Proxy) need to store processed versions of files to avoid redundant computation.
*   **Multi-Cloud/Hybrid Deployments:** When the application must be deployable both on-premises (Local Storage) and in the cloud (S3).

## When Not to Use
*   **Structured Data:** Do not use this for data that requires complex querying, indexing, or relational integrity; use the SQL store instead.
*   **High-Frequency State:** Avoid using file storage for rapidly changing application state or session data; use a low-latency key-value store like Redis.
*   **Small Configuration Values:** Small strings or flags should be stored in the database or configuration files rather than creating individual files in the backend.

## Key Benefits
*   **Vendor Neutrality:** The application remains decoupled from specific storage APIs, allowing for seamless migration between storage providers.
*   **Resilience:** The inclusion of a dedicated `retrylayer` minimizes the impact of intermittent infrastructure instability on the end-user experience.
*   **Consistency:** By separating the raw data (filestore) from the metadata (SQL store), the system maintains a "single source of truth" for file existence and properties.
*   **Developer Velocity:** Standardized mocks and interfaces allow teams to build and test features involving file I/O quickly and reliably.





## Adoptions (4)

### E2E Testing

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

### File Storage Implementation in E2E Testing

In the **E2E Testing** subsystem, the **File Storage** pattern is implemented as a lifecycle management system for test artifacts, transitioning data from local ephemeral storage to persistent cloud storage. The implementation focuses on capturing, aggregating, and archiving test results, screenshots, and videos generated during Cypress execution.

#### Implementation Approach
The subsystem utilizes a hybrid storage strategy. During test execution, results are written to the local file system using standardized paths. Once execution completes, the system aggregates these local files (primarily JSON reports and media) and uploads them to **AWS S3** for long-term retention and accessibility via the Test Automation Dashboard. This ensures that even in parallelized, containerized environments, test evidence is preserved.

#### Key Files
*   **`utils/constants.js`**: Centralizes file system path definitions, ensuring that all scripts (runners, reporters, and uploaders) point to consistent directories for results and artifacts.
*   **`utils/artifacts.js`**: The primary interface for cloud storage. It implements `saveArtifacts` and `getFiles` to recursively locate local test assets and upload them to AWS S3 using the AWS SDK.
*   **`save_report.js`**: Orchestrates the post-test storage workflow. It aggregates individual JSON test results into a consolidated report before triggering the artifact upload process.
*   **`run_test_cycle.js`**: Contains the `saveResult` function, which handles the initial persistence of test outcomes to the local disk immediately after a test suite finishes.

#### Notable Aspects
*   **Parallelization Support**: The storage logic is tightly coupled with `even_distribution.js`. This allows multiple parallel runners to store their specific shards of data locally without conflict, which are then uniquely identified during the S3 upload to prevent overwriting.
*   **Environment-Driven Configuration**: Storage behavior (such as S3 bucket targets and credentials) is managed via environment variables, allowing the same storage logic to function across local development and CI/CD pipelines.
*   **Automated Cleanup/Aggregation**: The system doesn't just store files; it transforms them by merging multiple JSON outputs into a single schema compatible with the external dashboard.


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


### Data Access Layer

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the Mattermost **Data Access Layer (DAL)**, the **File Storage** pattern is implemented as an abstracted infrastructure layer that decouples physical file persistence from the application’s business logic. While the relational database (SQL) manages file metadata, the `filestore` component (located in `server/platform/shared/filestore`) provides a unified interface for binary data operations across different backends like local filesystems or Amazon S3.

### Implementation Approach
The DAL implements this pattern by treating file storage as a pluggable driver. The `store` package coordinates between the SQL database (which stores `FileInfo` objects containing paths and MIME types) and the `FileBackend` interface (which handles the actual bits). This ensures that the application remains agnostic of whether files reside on a local disk or in the cloud. The implementation is highly resilient, utilizing a **layered architecture** where storage operations are wrapped in automatically generated decorators that handle retries and performance monitoring.

### Key Files
*   **`server/platform/shared/filestore`**: Contains the core data models and the `FileBackend` interface definitions that standardize how files are read, written, and moved.
*   **`server/channels/store/doc.go`**: Provides the architectural blueprint for the layered persistence design, explaining how the store integrates various storage backends.
*   **`server/channels/store/layer_generators/main.go`**: A utility that generates "Retry" and "Timer" layers. These generated files ensure that file storage interactions are robust against transient failures and are properly instrumented for telemetry.
*   **`server/channels/store/storetest/mocks`**: Provides mock implementations of the storage interfaces, allowing for isolated testing of the DAL without requiring a physical storage backend.

### Notable Aspects
*   **Layered Decorators**: Mattermost uses code generation to wrap file storage calls with cross-cutting concerns like timing and retries, reducing boilerplate and ensuring consistency across the DAL.
*   **Metadata/Content Separation**: There is a strict separation between the **relational metadata** (stored in SQL) and the **physical content** (stored via `filestore`). This allows for features like easy migration between storage backends without modifying the database schema.
*   **Context-Aware Routing**: Through `store/context.go`, the system can manage database routing preferences, ensuring that file-related metadata operations are directed to the appropriate master or replica nodes.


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


### Platform Services

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

The **Platform Services** subsystem implements the **File Storage** pattern through a centralized abstraction layer, primarily located in the `server/platform/shared/filestore` module. This implementation decouples high-level application features from the underlying storage infrastructure, allowing the system to switch between local filesystem storage and cloud-based solutions like Amazon S3 without modifying business logic.

### Implementation Approach
The subsystem defines a generic interface for file operations (Read, Write, Move, Delete, and Stat). This "File Storage Abstraction Layer" serves as the foundation for all file-related activities. High-level services within the platform, such as brand management or user profile handling, interact with this abstraction rather than writing directly to disk. This ensures that in a clustered environment, file access remains consistent regardless of which node handles the request.

### Key Files
*   **`server/platform/shared/filestore`**: The core module defining the `FileBackend` interface and providing concrete implementations for different storage drivers.
*   **`server/channels/app/brand.go`**: A practical implementation of the pattern, managing the lifecycle of brand images via `App.SaveBrandImage`, `App.GetBrandImage`, and `App.DeleteBrandImage`.
*   **`server/channels/app/platform/cluster_discovery.go`**: Manages node registration and heartbeats, ensuring that file storage operations are synchronized and accessible across all nodes in a High Availability (HA) setup.
*   **`server/channels/app/platform/busy.go`**: Monitors server load to potentially throttle non-essential file operations during high-traffic periods.

### Notable Aspects
*   **Infrastructure Agnosticism**: By using the `filestore` abstraction, Mattermost can support diverse environments (on-premise vs. cloud) using the same codebase.
*   **Cluster Consistency**: The integration with `cluster_discovery.go` ensures that file metadata and assets are handled consistently across distributed instances.
*   **Load Sensitivity**: A unique aspect is the coordination between file storage and the server's "busy" state. The system can disable or delay certain file-intensive tasks if the `PlatformService` detects the system is under heavy load, protecting core messaging performance.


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


### Enterprise Features

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Enterprise Features** subsystem of Mattermost, the **File Storage** pattern is implemented as a specialized management layer for high-sensitivity administrative artifacts, such as compliance reports and bulk data exports. Rather than implementing low-level storage drivers, this subsystem provides the logic for the lifecycle, access control, and generation of enterprise-specific files, leveraging the underlying platform's file storage capabilities through an interface-driven architecture.

### Implementation Approach
The implementation focuses on the secure creation, retrieval, and retention of system-generated files. It utilizes a "Register and Inject" pattern where enterprise storage logic is decoupled from the core server via the `einterfaces` layer. This allows the subsystem to handle specialized tasks—like generating daily compliance reports or processing bulk exports—while ensuring that these files are stored and served according to enterprise-grade security and data retention policies.

### Key Files
*   **`server/channels/app/compliance.go` & `server/channels/api4/compliance.go`**: These files manage the business logic and REST endpoints for creating and downloading compliance reports, ensuring only authorized users can trigger or access these sensitive files.
*   **`api/v4/source/exports.yaml`**: Defines the API contract for the lifecycle of system data export files, including listing, downloading (`DownloadExport`), and cleaning up (`DeleteExport`) large data sets.
*   **`server/channels/app/enterprise.go`**: Acts as the integration hub, using methods like `RegisterComplianceInterface` to dynamically inject enterprise storage logic into the application at runtime.
*   **`server/einterfaces/compliance.go`**: Defines the contract for background storage tasks, such as `StartComplianceDailyJob`.

### Notable Aspects
*   **Interface Decoupling**: By using `einterfaces`, the subsystem ensures that the core server remains agnostic of the specific storage logic required for enterprise features, facilitating modularity and easier testing via `enterprise_test.go`.
*   **Governance Integration**: The implementation is tightly coupled with **Data Retention** (`data_retention.go`), ensuring that stored compliance and export files are subject to the same organizational governance rules as standard message data.
*   **RBAC Enforcement**: Access to these files is strictly governed by the `access_control.go` interface, preventing unauthorized access to sensitive system exports.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/content_flagging.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/exports.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/cloud.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/compliance.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/content_flagging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/compliance.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/data_retention.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/enterprise.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/enterprise_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/app/platform/enterprise.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/access_control.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/account_migration.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/autotranslation.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/cloud.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/compliance.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/data_retention.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/intune.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/ldap.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/license.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/einterfaces/message_export.go.enc`


---
*Exported from ModernPath on 2026-03-24*
