# Data Models: files/server

**Tier:** module
**Angle:** data_models
**Target:** `files/server`

---

# Data Models Documentation

## Module Overview
The `files/server` module contains platform services, utilities, and infrastructure configurations. Based on the provided file analysis, the data models within this module are primarily **in-memory structures**, **configuration objects**, and **client DTOs** used for service interaction (e.g., AWS, SMTP, Marketplace).

**Note:** The provided analysis data does not contain database schema definitions, migration files, or explicit entity-relationship mappings (e.g., SQL table definitions). Persistence is abstracted behind interfaces (such as the `Store` interface in the MFA service), but the underlying database schemas are not defined in the analyzed files.

---

## Data Structures by Service

### 1. Audit Logging
**File:** `server/channels/audit/audit.go`

The audit system uses a queue-based approach to manage logging records.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **Audit** | Main audit logging structure containing the logger instance and callback handlers. | Logger instance, `OnQueueFull` callback, `OnError` callback. |

### 2. Mail Service
**File:** `server/platform/shared/mail/mail.go`

Defines configuration and internal data structures for sending emails via SMTP.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **SMTPConfig** | Configuration struct containing all settings required to connect to an SMTP server. | Host, port, security settings, authentication settings. |
| **mailData** | Internal struct holding all components of an email message. | Recipients, body, headers, embedded files. |
| **authChooser** | Implements `smtp.Auth` to dynamically choose between PLAIN and LOGIN authentication. | (Not specified in analysis) |
| **loginAuth** | Implements the SMTP LOGIN authentication mechanism. | (Not specified in analysis) |

### 3. AWS Metering
**File:** `server/platform/services/awsmeter/awsmeter.go`

Handles reporting usage statistics to the AWS Marketplace Metering Service.

| Struct/Interface | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **AwsMeter** | The main service struct. | Store, AWS service client, configuration. |
| **AWSMeterService** | Holds configuration and the client interface for the AWS Metering Service. | Configuration, client interface. |
| **AWSMeterReport** | Represents a single metering record. | Dimension, value, timestamp. |
| **MeteringService** | Abstraction for the AWS Marketplace Metering client to facilitate testing. | (Interface definition) |
| **marketplacemetering.MeterUsageInput** | Input parameters for the AWS MeterUsage API call (External SDK). | (Defined by AWS SDK) |
| **marketplacemetering.MeterUsageOutput** | Output response from the AWS MeterUsage API call (External SDK). | (Defined by AWS SDK) |

### 4. Multi-Factor Authentication (MFA)
**File:** `server/platform/shared/mfa/mfa.go`

Manages MFA secrets and token validation.

| Struct/Interface | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **MFA** | The main service struct. | Store dependency. |
| **Store** | Defines the contract for persisting MFA data. | Methods for secrets, active status, and used timestamps. |
| **InvalidToken** | A global error variable indicating token validation failure. | Error type. |

### 5. Upgrader
**Files:** `server/platform/services/upgrader/upgrader_linux.go`, `server/platform/services/upgrader/errors.go`

Handles binary upgrades and defines specific error types for failure modes.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **writeCounter** | Tracks the number of bytes transferred during a download. | `total` (int64), `read` (int64). |
| **InvalidPermissions** | Contextual error for file system permission failures. | `ErrType`, `Path`, `FileUsername`, `MattermostUsername`. |
| **InvalidArch** | Sentinel error for invalid architecture. | (Empty struct) |
| **InvalidSignature** | Sentinel error for invalid cryptographic signatures. | (Empty struct) |

### 6. Templates
**File:** `server/platform/shared/templates/templates.go`

Wraps Go's standard `html/template` package for thread-safe rendering.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **Container** | Holds parsed templates and a mutex for thread-safe access. | Parsed templates, read-write mutex. |
| **Data** | Data structure passed to templates. | `Props` (generic), HTML-specific maps. |

### 7. Inbucket Mail Client
**File:** `server/platform/shared/mail/inbucket.go`

Client for the Inbucket testing mail service API.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **JSONMessageHeaderInbucket** | Represents a list of email headers retrieved from the API. | (Not specified in analysis) |
| **JSONMessageInbucket** | Represents the full content of an email message. | Headers, body (text/HTML), metadata. |

### 8. Manual Testing
**File:** `server/channels/manualtesting/manual_testing.go`

Controller for creating ephemeral test data.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **TestEnvironment** | Holds context for manual tests. | Parameters, API client, created IDs, web context. |

### 9. Marketplace Client
**File:** `server/platform/services/marketplace/client.go`

Client for the Mattermost Marketplace API.

| Struct | Description | Attributes/Fields |
| :--- | :--- | :--- |
| **Client** | HTTP client for the Marketplace API. | HTTP client configuration. |

### 10. Web Utilities
**File:** `server/platform/shared/web/files.go`

Helper functions for serving files.

| Data Structure | Description | Type |
| :--- | :--- | :--- |
| **UnsafeContentTypes** | A list of MIME types considered unsafe to serve directly (converted to text/plain). | Array |
| **MediaContentTypes** | A list of MIME types considered safe media that can be displayed inline. | Array |

---

## Persistence & Schemas
**Status:** Not determined from available code.

The analysis data references a `Store` interface in the MFA service (`server/platform/shared/mfa/mfa.go`) and a `store` dependency in the AWS Metering service (`server/platform/services/awsmeter/awsmeter.go`). However, the actual database schemas, table definitions, or migration files are **not present** in the provided file analysis data.

## Relationships
**Status:** Not determined from available code.

No explicit entity relationships (e.g., foreign keys, joins, or associations like `belongs_to` or `has_many`) were found in the provided code snippets. Relationships are likely handled at the database layer or within the unanalyzed store implementations.

## Data Validation
Validation rules are primarily implemented as business logic within the service functions rather than schema constraints.

*   **MFA:** Secrets must be 20 bytes long (160 bits) encoded in base32.
*   **Upgrader:** Upgrades are restricted to Linux amd64 architecture; requires write permissions to the executable directory.
*   **Mail:** LOGIN authentication is enforced only over TLS connections.
*   **Web:** Unsafe content types (JavaScript, HTML) are sanitized to `text/plain` to prevent XSS.


---

## Summary

# Data Models Documentation
