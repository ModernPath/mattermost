# Interfaces: files/server

**Tier:** module
**Angle:** interfaces
**Target:** `files/server`

---

# Interfaces Documentation: files/server

This document outlines the external APIs, protocols, and integration points for the `files/server` module, based on the provided structural analysis.

## 1. External Service Integrations

The module interacts with several external services and APIs for infrastructure, billing, and plugin management.

### AWS Marketplace Metering Service
Used to report usage statistics for billing compliance.
*   **Protocol:** AWS SDK (v2).
*   **Authentication:** EC2 instance roles via `ec2rolecreds`.
*   **Operations:** 
    *   `MeterUsage`: Sends usage records (dimensions like `AwsMeteringDimensionUsageHrs`) to the AWS Marketplace.
*   **Data Format:** JSON (via `AWSMeterReport.ToJSON`).

### Mattermost Marketplace API
Used to fetch and manage plugin information.
*   **Protocol:** HTTP/REST.
*   **Endpoints (Relative to Marketplace Address):**
    *   `GET /plugins`: Fetches a list of plugins based on filters.
    *   `GET /plugin`: Fetches a specific plugin version (requires `PluginId` and `pluginVersion`).
*   **Security:** Supports insecure HTTP for `localhost` or `127.0.0.1` addresses; otherwise uses standard secure HTTP.

### SMTP (Mail Service)
Handles outbound email communication.
*   **Protocols:** SMTP, SMTPS (TLS), and StartTLS.
*   **Authentication Mechanisms:**
    *   `PLAIN` (Preferred if supported).
    *   `LOGIN` (Custom implementation, restricted to TLS-encrypted connections).
*   **Integration Specifics:**
    *   **SendGrid:** Supports custom `X-SMTPAPI` headers for category tracking.
    *   **Headers:** Automatically injects `Auto-Submitted: auto-generated` and `Precedence: bulk`.
    *   **MIME:** Uses RFC 2047 encoding for headers.

### Inbucket API (Testing)
A client for the Inbucket testing service used during integration tests.
*   **Protocol:** HTTP/REST.
*   **Endpoints:**
    *   `GET /api/v1/mailbox/{mailbox}`: Retrieves message headers.
    *   `GET /api/v1/mailbox/{mailbox}/{id}`: Retrieves full message details.
    *   `DELETE /api/v1/mailbox/{mailbox}`: Clears a mailbox.

---

## 2. HTTP Endpoints & Web Interfaces

The module defines specific handlers for manual testing and system health.

### Manual Testing Controller
*   **Endpoint:** (Path not explicitly defined in provided code, but handled by `ManualTest` function).
*   **Methods:** `GET`.
*   **Parameters:**
    *   `uid`: (Optional) UUID used to seed random data generation.
    *   `test`: (Optional) Dispatches to specific test functions (e.g., `testAutoLink`).
*   **Behavior:** Creates ephemeral users/teams/channels, sets session cookies, and redirects to `/channels/town-square`.

### System Health
*   **Endpoint:** `/api/v4/system/ping`.
*   **Purpose:** Used by Docker Compose health checks to determine node readiness.

---

## 3. Protocols & Communication Standards

### Multi-Factor Authentication (MFA)
*   **Protocol:** TOTP (Time-based One-Time Password) via `dgoogauth`.
*   **Secret Format:** Base32 encoded (20 bytes entropy).
*   **Output Formats:** 
    *   `otpauth://` URL scheme for authenticator apps.
    *   QR Code (PNG image bytes).
*   **Validation:** Uses a window size of 3 to account for clock drift and implements replay protection by tracking used timestamps.

### File Serving & Streaming
Helper functions in `platform/shared/web/files.go` manage how files are delivered over HTTP.
*   **Security Enforcement:**
    *   Forces `Content-Type: text/plain` for unsafe types: `application/javascript`, `application/ecmascript`, `text/javascript`, `text/ecmascript`, `text/html`.
    *   **Headers:**
        *   `X-Frame-Options: DENY`
        *   `Content-Security-Policy: frame-ancestors 'none'`
        *   `Content-Disposition`: Set to `inline` for images/video/audio, and `attachment` for all other types.

### Binary Upgrader (Linux)
Handles self-updates for the server binary.
*   **External Call:** Downloads tarballs from a URL constructed using the current version and build number.
*   **Integrity Verification:** Uses detached PGP signatures verified against an embedded public key.

---

## 4. Event & Logging Interfaces

### Audit Logging
Structured logging system for security and compliance.
*   **Data Structure:** `AuditRecord` containing:
    *   `EventName` (string)
    *   `Status` (string)
    *   `Actor` (struct)
    *   `EventData` (map)
    *   `Meta` (map)
*   **Output:** Supports multiple configurable targets with an internal queue (default size 1000).

---

## 5. Error Handling & Status Codes

The module uses structured error types to communicate failure states across interfaces:

| Error Type | Context | Description |
| :--- | :--- | :--- |
| `InvalidArch` | Upgrader | Attempted upgrade on a non-Linux or non-amd64 system. |
| `InvalidSignature` | Upgrader | PGP signature verification failed for the downloaded binary. |
| `InvalidPermissions` | Upgrader | Insufficient filesystem permissions to overwrite the executable. |
| `InvalidToken` | MFA | The provided TOTP token is incorrect or has already been used. |
| `AppError` | Manual Testing | Standardized server errors (e.g., 400 for invalid input, 500 for server failure). |

---

## 6. Infrastructure Orchestration (Docker Compose)

The module defines a complex multi-service environment via `docker-compose.yaml` and overrides:
*   **Databases:** PostgreSQL (Port 5432).
*   **Object Storage:** MinIO (Ports 9000, 9001).
*   **Search:** Elasticsearch/OpenSearch (Port 9200).
*   **Cache:** Redis (Port 6379).
*   **Observability:** 
    *   Prometheus (Port 9090)
    *   Grafana (Port 3000)
    *   Loki (Port 3100)
    *   OTel Collector (Ports 4317, 4318)
*   **Networking:** Custom bridge network `mm-test` (Subnet `192.168.254.0/24`).


---

## Summary

# Interfaces Documentation: files/server
