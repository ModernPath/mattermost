# Use Cases: files/server

**Tier:** module
**Angle:** use_cases
**Target:** `files/server`

---

This document describes the user-facing workflows and business processes implemented within the `files/server` module. It focuses on how administrators and users interact with the system's platform services.

## User Roles and Personas

Based on the provided code, the following roles interact with the system:

*   **System Administrator:** Responsible for server maintenance, including upgrading server editions, configuring audit logs, managing marketplace plugins, and setting up infrastructure.
*   **End User:** Interacts with the platform for communication, manages their own security settings (MFA), and accesses shared files.
*   **Developer/Tester:** Utilizes specific endpoints and configurations to set up ephemeral testing environments and local development clusters.

---

## Key User Journeys and Workflows

### 1. In-Place Server Upgrade (Linux)
Administrators can perform an automated upgrade of the Mattermost server binary, specifically transitioning from Team Edition to Enterprise Edition.

*   **Eligibility Check:** The system validates that the server is running on Linux (amd64) and is not already an Enterprise build (`CanIUpgradeToE0`).
*   **Permission Validation:** The system ensures the process has sufficient filesystem permissions to overwrite the executable (`canIWriteTheExecutable`).
*   **Automated Download:** The server fetches the latest release tarball from a remote repository based on the current version string (`getCurrentVersionTgzURL`).
*   **Security Verification:** The downloaded package is verified against a detached PGP signature using an embedded public key to ensure authenticity (`verifySignature`).
*   **Atomic Replacement:** The system backs up the current binary, extracts the new one, and replaces the executable.
*   **Progress Monitoring:** Administrators can track the upgrade progress via a percentage status and retrieve any error states encountered during the process (`UpgradeToE0Status`).

### 2. Multi-Factor Authentication (MFA) Setup
Users can enhance their account security by configuring Time-based One-Time Passwords (TOTP).

*   **Secret Generation:** The user requests a new MFA secret. The system generates a random 20-byte base32 secret and a corresponding QR code (`GenerateSecret`).
*   **Activation:** The user scans the QR code with an authenticator app and provides a token. The system validates the token and marks MFA as active for the user (`Activate`).
*   **Token Validation:** During login or sensitive actions, the user provides a TOTP token. The system validates it while accounting for clock drift (window of 3) and prevents replay attacks by tracking used timestamps (`ValidateToken`).
*   **Deactivation:** Users can disable MFA, which clears their secret and active status from the system (`Deactivate`).

### 3. Marketplace Plugin Management
Administrators interact with the Mattermost Marketplace to extend server functionality.

*   **Browsing Plugins:** Admins can retrieve a list of available plugins, filtered by specific criteria (`GetPlugins`).
*   **Version Selection:** Admins can fetch details for a specific version of a plugin or automatically retrieve the latest available release (`GetPlugin`, `GetLatestPlugin`).
*   **Security Context:** The system automatically adjusts connection security (e.g., allowing insecure connections for localhost) based on the configured marketplace address.

### 4. File and Media Access
Users access files and media shared within the platform.

*   **Secure File Download:** When a user requests a file, the system sanitizes the content type (e.g., forcing `text/plain` for unsafe types like JavaScript or HTML) to prevent XSS attacks (`setHeaders`).
*   **Inline Viewing vs. Attachment:** The system determines if a file should be displayed directly in the browser (images, video, audio) or forced as a download based on its MIME type (`MediaContentTypes`).
*   **Security Headers:** All file deliveries include headers to prevent the content from being embedded in unauthorized iframes (`X-Frame-Options: DENY`).

---

## Business Process Flows

### 1. AWS Marketplace Billing and Metering
For instances deployed via AWS Marketplace, the system implements a background billing process.

1.  **Usage Aggregation:** The system retrieves active user counts from the database for specific billing dimensions (`GetUserCategoryUsage`).
2.  **AWS Reporting:** The service communicates with the AWS Marketplace Metering Service using EC2 instance role credentials.
3.  **Compliance Logging:** Successful reports (containing a `MeteringRecordId`) and failures are logged to ensure billing transparency and troubleshooting.

### 2. Audit Logging and Compliance
The system maintains a structured record of administrative and user actions for security compliance.

*   **Event Capture:** Actions (e.g., user updates) are captured as structured audit records containing the actor, event data, and metadata (`LogRecord`).
*   **Queue Management:** Records are queued (default size 1000) to prevent performance degradation. If the queue fills, the system can be configured to drop records or trigger a callback (`onQueueFull`).
*   **Multi-Target Output:** Administrators can configure audit logs to be written to various targets, such as local files or external logging services.

### 3. Automated Testing Environment Setup
Testers can rapidly provision ephemeral environments for manual verification.

1.  **Request Initiation:** A user accesses the `/manualtest` endpoint with specific parameters (e.g., `uid`, `team`, `channel`).
2.  **Deterministic Data Creation:** The system uses the provided UID to seed a random generator, ensuring predictable creation of test users, teams (prefixed with `zz`), and channels.
3.  **Session Injection:** The system automatically logs in the newly created test user and sets the necessary session cookies.
4.  **Automatic Redirection:** The user is redirected directly into the created test channel (e.g., `town-square`) to begin testing.

---

## Permission and Access Control Scenarios

*   **Upgrade Execution:** Restricted by filesystem ownership. The user running the Mattermost process must own the executable or have write permissions to the directory (`canIWriteTheExecutable`).
*   **MFA Management:** Users can only activate or deactivate MFA for their own accounts, verified through the platform's storage interface.
*   **Binary Integrity:** The upgrade process is strictly limited to Linux amd64 architectures; attempts on other platforms result in an `InvalidArch` error.

---

## Edge Cases and Error Handling

*   **MFA Replay Prevention:** The system explicitly rejects tokens that have already been used within the valid time window to prevent session hijacking.
*   **Upgrade Rollback:** If binary replacement fails during an upgrade, the system attempts to restore the original binary from a backup before terminating.
*   **Mail Delivery Failures:** The system converts HTML emails to plain text as a fallback and uses a retry mechanism (`RetryInbucket`) when verifying email delivery in test environments.
*   **Audit Queue Overflow:** If the audit logging target is unreachable or the queue is full, the system logs a failure and drops the record to prevent server hangs.


---

## Summary

This document describes the user-facing workflows and business processes implemented within the `files/server` module. It focuses on how administrators and users interact with the system's platform services.
