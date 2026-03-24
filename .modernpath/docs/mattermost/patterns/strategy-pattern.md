# Strategy Pattern

**Category:** integration
**Status:** active
**Owner:** auto-discovered

# Strategy Pattern

## What it is
The **Strategy Pattern** is a behavioral design pattern used within this codebase to define a family of interchangeable algorithms or infrastructure providers. By encapsulating specific logic behind a common interface, the application can switch between different implementations at runtime or via configuration without modifying the core business logic.

In this repository, the pattern is primarily categorized under **integration**, as it serves as the bridge between high-level services (like search, storage, or security) and specific third-party technologies or protocols.

## How it works
The implementation follows a standard decoupled architecture across several key subsystems:

1.  **Interface Definition:** A central interface defines the contract that all strategies must follow. For example, the `PasswordHasher` interface defines methods like `Hash` and `Compare`, while the `FileBackend` interface defines `ReadFile` and `WriteFile`.
2.  **Concrete Implementations:** Specific logic is isolated in dedicated packages.
    *   **Search:** Elasticsearch and OpenSearch implementations are separated into their own modules within `enterprise/elasticsearch`.
    *   **Storage:** The `filestore` service provides strategies for local disk storage versus Amazon S3.
    *   **Security:** The `password/hashers` module contains multiple strategies (e.g., Bcrypt, Argon2) to handle credential verification.
3.  **Selection Mechanism:** A factory or configuration manager inspects the system settings (e.g., `config.json`) to instantiate the appropriate strategy. The rest of the application interacts only with the abstraction, remaining agnostic of the underlying implementation.

## When to Use
*   **Infrastructure Agnosticism:** When the system must support multiple backend providers, such as switching between different cache engines (Redis vs. In-memory) or search engines (Elasticsearch vs. OpenSearch).
*   **Algorithm Evolution:** When security requirements change over time. The `password/hashers` implementation allows the system to support new, more secure hashing algorithms while maintaining legacy strategies for existing users.
*   **Environment Variability:** When behavior needs to differ between development (local file storage) and production (cloud-native S3 storage).

## When Not to Use
*   **Over-Engineering:** If a service will only ever have one implementation, creating an interface and multiple strategy folders adds unnecessary boilerplate and cognitive load.
*   **Tight Coupling:** If the "strategies" require significantly different input parameters that cannot be generalized into a common interface, forcing them into this pattern may lead to "leaky abstractions."

## Key Benefits
*   **Open/Closed Principle:** New strategies (e.g., a new image proxy provider or a new database backend) can be added to the codebase without altering the services that consume them.
*   **Enhanced Testability:** By using interfaces, developers can easily swap complex infrastructure strategies for lightweight "mock" strategies during unit testing.
*   **Separation of Concerns:** Business logic in the `app` layer remains focused on *what* needs to be done, while the strategy implementations handle the *how* regarding specific external integrations.





## Adoptions (4)

### E2E Testing

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the Mattermost E2E Testing subsystem, the **Strategy Pattern** is implemented to handle diverse test execution environments and to validate various backend configurations, such as the Elasticsearch and OpenSearch engines. The subsystem decouples the "what" (test logic) from the "how" (execution and environment strategy).

### Implementation Approach
The subsystem utilizes environment-driven orchestration scripts to select execution strategies at runtime. By passing specific flags or environment variables, the runner determines whether to execute tests in parallel, target specific backend search engines, or use a dashboard-led execution flow. The `run_tests.js` and `run_test_cycle.js` scripts act as the context managers, switching between local execution, CI-based sharding, or remote-orchestrated cycles.

### Key Files
- **`cypress.config.ts`**: Acts as the strategy configuration hub, defining service endpoints and environment variables that dictate which backend (e.g., Elasticsearch) the tests interact with.
- **`run_tests.js`**: Orchestrates the execution strategy, managing parameters for parallelization, filtering, and configuration overrides.
- **`even_distribution.js`**: Implements a specific strategy for test sharding, providing the logic to calculate how test files are distributed across multiple parallel runners.
- **`run_test_cycle.js`**: Manages a dashboard-driven execution strategy, fetching instructions from an external API to determine which tests to run.

### Notable Aspects
A significant design choice is the isolation of the distribution logic in `even_distribution.js`. This allows the testing framework to swap sharding algorithms without modifying the core Cypress runner. Furthermore, the reporting mechanism (via `save_report.js` and `artifacts.js`) follows a strategy-like approach, where the destination (S3 vs. local) and format of test outcomes are determined by the execution context, ensuring the framework remains agnostic of the underlying CI provider.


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


### Channels Core

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Channels Core** subsystem of Mattermost, the **Strategy Pattern** is implemented to provide a pluggable search architecture. This allows the platform to switch between different search backends—specifically **Elasticsearch** and **OpenSearch**—without modifying the core business logic or the API layer.

### Implementation Approach
The core system defines a common interface (typically a `SearchEngine` interface) that abstracts operations such as indexing, searching, and deleting data. At server startup or during configuration updates, the system evaluates the `ElasticsearchSettings` (specifically the connection strings and engine type). Based on this configuration, the system instantiates the appropriate concrete strategy. The API layer in `server/channels/api4` remains engine-agnostic; it invokes high-level search methods which the core then delegates to the currently active search strategy.

### Key Files
*   **`enterprise/elasticsearch/elasticsearch`**: Contains the concrete implementation for the Elasticsearch strategy, handling the specific JSON DSL and version-specific API calls.
*   **`enterprise/elasticsearch/opensearch`**: Contains the concrete implementation for the OpenSearch strategy, encapsulating logic specific to the OpenSearch fork.
*   **`server/channels/api4/api.go`**: While primarily for routing, this file (and the associated search handlers) acts as the entry point that triggers search logic, demonstrating how the API interacts with the abstracted search service rather than a specific database.
*   **`server/channels/app` (Search Logic)**: Acts as the "Context" in the Strategy Pattern, holding a reference to the active search engine implementation and delegating tasks to it.

### Notable Aspects
*   **Fallback Mechanism**: A notable design choice is the inclusion of a "Database" search strategy. If neither Elasticsearch nor OpenSearch is enabled, the system defaults to a SQL-based search strategy, ensuring the Strategy Pattern provides high availability of the search feature regardless of infrastructure.
*   **Dynamic Swapping**: The implementation supports dynamic switching; if a sysadmin changes the search backend in the System Console, the core can re-initialize the strategy without requiring a full server restart.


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


### API Specifications

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **API Specifications** subsystem, the Strategy Pattern is implemented through a modular build-time pipeline that decouples the definition of the API from the logic used to assemble, validate, and enhance it. While the subsystem defines the external "interface" for runtime strategies (like Elasticsearch vs. OpenSearch search backends), it internally utilizes the pattern to manage complex OpenAPI v3 specifications.

### Implementation Approach

The subsystem employs a strategy-based approach to **OpenAPI document construction**. Instead of a monolithic build process, it delegates specific transformation tasks to a suite of specialized scripts and tools. Each script encapsulates a specific "strategy" for handling different segments of the specification—such as tags, schemas, or code examples. This allows the build system to process diverse inputs (remote specs, local YAML fragments, and Go source code) and unify them into a single, compliant API reference.

### Key Files

*   **`playbooks/extract.js`**: Implements the strategy for decomposing remote OpenAPI specifications into granular, manageable files (paths, schemas, and security schemes) using the `Extractor.run` method.
*   **`playbooks/merge-definitions.js` & `merge-tags.js`**: These scripts provide specific strategies for aggregating disparate YAML components. They follow a consistent execution pattern (`run()`) to merge metadata into the primary specification.
*   **`server/main.go`**: Implements a dynamic strategy for code example injection. It parses Go test files to extract real-world usage examples and injects them into the YAML specs, ensuring documentation stays synchronized with the codebase.
*   **`v4/source/access_control.yaml` & `audit_logging.yaml`**: These files define the common API "interfaces" that various backend strategies (like different audit log engines) must fulfill, maintaining a consistent contract for API consumers.

### Notable Aspects

*   **Build-Time Orchestration**: Unlike typical runtime implementations, this pattern is applied during the build phase via `package.json`. This allows developers to swap or update the documentation generation logic without altering the core API definitions.
*   **Interface Enforcement**: The use of `.spectral.yaml` acts as a validation strategy, ensuring that regardless of how a specification is merged or extracted, the final output adheres to a strict, standardized interface.
*   **Code-to-Doc Synchronization**: The Go-based injection strategy in `main.go` is a unique design choice that treats source code as a strategic input for documentation, reducing manual updates.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/api/CONTRIBUTING.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/package.json.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/package-lock.json.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/playbooks/extract.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/playbooks/merge-definitions.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/playbooks/merge-tags.js.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/playbooks/tags.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/README.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/server/main.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/.spectral.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/access_control.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/actions.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/agents.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/ai.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/audit_logging.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/bookmarks.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/bots.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/brand.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/channels.yaml.enc`
  - `/app/repos/org-20/mattermost_mattermost/api/v4/source/cloud.yaml.enc`


### Enterprise Features

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

### Strategy Pattern Implementation in Enterprise Features

In the Mattermost **Enterprise Features** subsystem, the **Strategy Pattern** is implemented to decouple high-level application logic from specific enterprise-grade implementations, such as search engines (Elasticsearch vs. OpenSearch) or authentication providers (LDAP vs. SAML). This allows the system to swap backend logic dynamically based on configuration and licensing without modifying the core `app` layer.

#### Implementation Approach
The subsystem defines a set of abstract contracts in the `einterfaces` directory. At server initialization, the application checks for available enterprise modules. If a module is present, it "registers" its specific implementation into the application's platform context using dedicated registration functions. The application logic (the "Context" in Strategy terminology) then invokes these features through the interface pointers. For example, the search functionality doesn't interact with Elasticsearch directly; it interacts with an `ElasticsearchInterface` that is fulfilled by either the standard Elasticsearch or OpenSearch implementation at runtime.

#### Key Files
- **`server/einterfaces/`**: Contains the strategy interfaces, such as `compliance.go` (for reporting jobs) and `account_migration.go` (defining `MigrateToLdap` and `MigrateToSaml` strategies).
- **`server/channels/app/platform/enterprise.go`**: Acts as the registration hub, providing functions like `RegisterElasticsearchInterface` and `RegisterClusterInterface` to inject concrete strategies into the platform.
- **`server/channels/app/enterprise.go`**: Manages the lifecycle and registration of application-level strategies like `RegisterComplianceInterface` and `RegisterDataRetentionInterface`.
- **`server/channels/app/compliance.go`**: A consumer of the strategy; it invokes methods on the registered compliance interface to execute jobs without knowing the underlying implementation details.

#### Notable Aspects
- **Dynamic Dependency Injection**: Instead of traditional constructor injection, Mattermost uses a registration-based approach. This allows enterprise code to remain physically separate from the open-source core while being "plugged in" during the boot sequence.
- **License-Gated Strategies**: The selection and activation of a strategy are often conditional, triggered only when a valid Enterprise license is detected, effectively using the Strategy pattern to manage feature-flagging and tier-based access.
- **Unified Interface Aggregation**: Files like `access_control.go` aggregate multiple related strategies (policy administration and enforcement) into a single unified interface to simplify the consumption of complex enterprise logic.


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
