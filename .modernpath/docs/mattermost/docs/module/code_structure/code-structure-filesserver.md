# Code Structure: files/server

**Tier:** module
**Angle:** code_structure
**Target:** `files/server`

---

# Code Structure Documentation: files/server

## Overview
The `files/server` module serves as a core component of the **Platform Services** subsystem. Its primary role is to provide infrastructure orchestration, shared utilities (MFA, Mail, Templates), and platform-specific services (Upgrader, AWS Metering). The module is organized into a hierarchical structure that separates core application logic (`channels/`) from reusable platform components (`platform/`).

## Directory Structure

The module is organized into the following directory hierarchy:

- **`/` (Root)**: Contains build configurations (`.golangci.yml`), style linting (`.sass-lint.yml`), and Docker orchestration files for development and testing.
- **`channels/`**: Contains core application features.
    - `audit/`: Implements structured, queue-based audit logging.
    - `manualtesting/`: Provides HTTP handlers for dynamic test environment setup.
    - `doc/`: Contains documentation redirects.
- **`fips/`**: Manages FIPS 140-2 compliance flags using Go build tags.
- **`platform/`**: The primary location for shared and service-level logic.
    - `services/`: Contains standalone service integrations.
        - `awsmeter/`: AWS Marketplace usage reporting.
        - `marketplace/`: Client for the Mattermost Plugin Marketplace.
        - `upgrader/`: Linux-specific binary self-update logic.
    - `shared/`: Reusable utilities across the platform.
        - `mail/`: SMTP client and Inbucket testing integration.
        - `mfa/`: Multi-factor authentication (TOTP) logic.
        - `templates/`: Thread-safe HTML template rendering.
        - `web/`: HTTP response helpers for file serving.

## Module Organization & Layering

### 1. Service Layering
The module demonstrates a clear separation between **Services** and **Shared Utilities**:
- **Services (`platform/services/`)**: These are higher-level components that often interact with external APIs (AWS, Marketplace) or perform system-level operations (Upgrader).
- **Shared (`platform/shared/`)**: These are foundational utilities used by other parts of the server, such as the `mail` and `mfa` packages. They typically define interfaces for storage to remain decoupled from specific database implementations.

### 2. Platform-Specific Implementations
The module uses Go build tags to manage platform-specific code:
- **Upgrader**: The `upgrader_linux.go` file contains the actual implementation for binary replacement, while `upgrader.go` provides stub implementations for non-Linux systems, returning `InvalidArch` errors.
- **FIPS**: The `fips/` directory uses `//go:build requirefips` and `//go:build !requirefips` to toggle the `IsEnabled` constant at compile time.

### 3. Infrastructure Orchestration
The module includes extensive Docker Compose configurations:
- `docker-compose.yaml`: Orchestrates a high-availability cluster (Leader-Follower) with observability tools (Prometheus, Grafana, Loki).
- `docker-compose.makefile.yml`: Defines standard backing services (PostgreSQL, MinIO, Redis, OpenSearch).
- `docker-compose.pgvector.yml`: An override for enabling vector search in PostgreSQL.

## Key Components & Responsibilities

| Component | Responsibility | Key Files |
| :--- | :--- | :--- |
| **Upgrader** | Manages in-place Linux binary upgrades, PGP verification, and atomic replacement. | `upgrader_linux.go`, `errors.go` |
| **Audit Logger** | Provides a queue-based system for logging structured audit records with support for multiple targets. | `audit.go` |
| **MFA Service** | Handles TOTP secret generation, QR code creation, and token validation with replay protection. | `mfa.go` |
| **Mail Service** | Implements SMTP communication with support for STARTTLS, LOGIN/PLAIN auth, and Inbucket testing. | `mail.go`, `inbucket.go` |
| **AWS Meter** | Aggregates user usage data and reports it to the AWS Marketplace Metering Service. | `awsmeter.go` |
| **Template Container** | Provides thread-safe management and rendering of HTML templates using `html/template`. | `templates.go` |

## Architectural Patterns

- **Queue-Based Processing**: The `audit` package uses a internal queue (default size 1000) to decouple record generation from log writing.
- **Dependency Injection**: Services like `AwsMeter` and `MFA` accept interfaces (e.g., `store.Store`, `mfa.Store`) to abstract data persistence.
- **Self-Update Pattern**: The `upgrader` package implements a complete workflow for downloading, verifying, and replacing the running executable.
- **Facade Pattern**: The `templates` package wraps Go's standard template library to provide a simplified, thread-safe API for the platform.
- **Strategy Pattern**: The `mail` package uses an `authChooser` to dynamically select between PLAIN and LOGIN authentication based on server capabilities.

## Dependency Graph (Internal & External)

### External Dependencies
- **AWS SDK (`github.com/aws/aws-sdk-go-v2`)**: Used by `awsmeter` for Marketplace reporting.
- **TOTP/Crypto**: `github.com/dgryski/dgoogauth` (MFA), `golang.org/x/crypto/openpgp` (Upgrader).
- **Testing**: `github.com/stretchr/testify` is used extensively across all `_test.go` files.
- **Utilities**: `github.com/pkg/errors` for error wrapping and context.

### Internal Dependencies
- **`server/public/model`**: The central data model used by almost every component for structure definitions.
- **`server/public/shared/mlog`**: The standard logging interface used for system and audit logs.
- **`server/v8/channels/store`**: The data access layer used by `awsmeter` and `manualtesting`.
- **`server/public/shared/httpservice`**: Used by the `marketplace` client for standardized HTTP requests.

## Build Configuration & Tooling

- **Linting**: 
    - `.golangci.yml` configures `golangci-lint` with specific linters like `errcheck`, `govet`, and `staticcheck`, including path-specific exclusions for the `enterprise` and `store` layers.
    - `.sass-lint.yml` enforces BEM naming conventions and nesting limits for SCSS files.
- **Path Resolution**: `path.go` provides a `GetPackagePath()` utility using `runtime.Caller(0)` to allow tests to locate resources relative to the package directory.
- **FIPS Compliance**: Managed via build tags in the `fips/` directory to ensure cryptographic standards are met when required.

```mermaid
graph TD
    subgraph Platform_Services
        subgraph Services
            Upgrader[Upgrader Service]
            AWSMeter[AWS Metering]
            Marketplace[Marketplace Client]
        end
        subgraph Shared
            MFA[MFA Logic]
            Mail[Mail/SMTP Service]
            Templates[Template Engine]
            WebHelpers[Web/File Helpers]
        end
    end

    subgraph Channels
        Audit[Audit Logging]
        ManualTesting[Manual Testing Controller]
    end

    subgraph Public_API
        Model[Public Model]
        MLog[Shared Logger]
    end

    Services --> Model
    Shared --> Model
    Channels --> Model
    Services --> MLog
    Channels --> MLog
    Upgrader -.-> |Linux Only| OS[Operating System]
    Mail --> Inbucket[Inbucket Testing API]
```

## Entry Points
- **Manual Testing**: `channels/manualtesting/manual_testing.go` defines the `ManualTest` HTTP handler which serves as an entry point for triggering dynamic test scenarios.
- **Upgrader**: `platform/services/upgrader/upgrader_linux.go` defines `UpgradeToE0` as the primary entry point for the self-update workflow.
- **Audit**: `channels/audit/audit.go` defines `Init()` and `LogRecord()` as the primary lifecycle and operational entry points for auditing.


---

## Summary

# Code Structure Documentation: files/server
