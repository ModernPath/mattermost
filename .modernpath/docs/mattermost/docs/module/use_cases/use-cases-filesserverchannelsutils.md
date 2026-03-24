# Use Cases: server/channels/utils

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/utils`

---

This documentation describes the user workflows and business processes supported by the `server/channels/utils` module. This module provides the core logic for license management, content rendering, security validation, and system configuration adjustments.

## Overview
The Channels Core Utilities module facilitates critical business processes ranging from administrative license enforcement to the localized display of user content. It ensures that the application behaves consistently across different platforms (Web, Mobile, Desktop) and deployment environments (Root vs. Subpath).

## User Roles and Personas
The following roles are explicitly defined in the system's policy-to-role mapping configuration (`policies-roles-mapping.json`):
*   **System Admin:** Manages system-wide settings, licenses, and global restriction policies.
*   **Team Admin:** Manages team-specific permissions and member invites.
*   **Channel Admin:** Manages specific channel properties and deletions.
*   **Team User / Channel User:** Standard users subject to administrative restrictions.

## Key User Journeys and Workflows

### 1. License Lifecycle Management
This workflow handles how Mattermost licenses are applied and communicated to the client.
*   **License Validation:** When a license is provided (e.g., uploaded by a System Admin), the system validates the cryptographic RSA signature using embedded public keys. It distinguishes between "production" and "test" environments, rejecting test licenses in production environments.
*   **Client Provisioning:** The system converts raw license data into a format suitable for the client.
*   **Data Sanitization:** Before sending license details to the client UI, the system strips sensitive information (Customer ID, Name, Email, and specific dates) to ensure privacy while still enabling licensed features.

### 2. Content Rendering and Notifications
This workflow governs how user-generated content is transformed for display and delivery.
*   **Markdown to HTML Conversion:** User posts are converted from Markdown to HTML for web rendering. During this process, relative links are automatically transformed into absolute links based on the configured `SiteURL`.
*   **Notification Formatting:** For plain-text contexts (like email or push notifications), the system strips Markdown syntax while preserving line breaks and code block content to maintain readability.
*   **Localized Time Display:** Post timestamps are formatted based on individual user preferences, including specific timezones and the choice between 12-hour or 24-hour (military) time. Month names are translated into the user's local language.

### 3. Permission and Access Control Scenarios
The system dynamically adjusts user capabilities based on administrative "Restriction Policies" defined in `policies-roles-mapping.json`.
*   **Team Invite Restrictions:** If a System Admin restricts team invites, the system automatically revokes the `invite_user` permission from `team_user` or `team_admin` roles based on the chosen restriction level (`all`, `team_admin`, or `system_admin`).
*   **Channel Management Restrictions:** Policies can be applied to restrict who can create, delete, or manage the properties of public and private channels.
*   **Request Origin Validation:** The system validates the `Origin` header of incoming requests against a configured list of allowed origins to prevent unauthorized cross-origin access.

### 4. Deployment on Subpaths
This workflow supports hosting Mattermost on a non-root URL (e.g., `company.com/mattermost`).
*   **Asset Rewriting:** The system automatically updates static asset files (`root.html`, `manifest.json`, and CSS files) to include the correct subpath.
*   **Security Header Generation:** The system calculates SHA-256 hashes for inline scripts to ensure Content Security Policy (CSP) compliance when running on a subpath.

### 5. Mobile Authentication and Error Handling
Specific workflows exist to handle the transition between web-based authentication and mobile apps.
*   **OAuth Completion:** After a user authenticates via a mobile device, the system renders a specialized HTML page to signal completion and redirect the user back to the mobile app.
*   **Secure Error Rendering:** When errors occur, the system renders error pages with signed URLs (using ECDSA signatures) to prevent users or malicious actors from tampering with error parameters in the URL.
*   **Custom URL Scheme Validation:** For mobile redirects, the system validates that the target URL uses an authorized custom scheme (defined in `AppCustomURLSchemes`) to prevent "open redirect" vulnerabilities.

## Business Process Flows

### Secure Archive Extraction
When the system needs to extract a ZIP archive (e.g., for plugins or imports):
1.  **Path Sanitization:** Every file path within the ZIP is checked for directory traversal attacks (e.g., `../../`).
2.  **Validation:** Invalid filenames (e.g., those consisting only of dots) are rejected.
3.  **Permission Enforcement:** The system enforces strict filesystem permissions: `0700` for new directories and `0600` for extracted files.

### IP Address Resolution
To support auditing and security logging, the system resolves the "true" client IP address:
1.  It inspects the `X-Forwarded-For` header.
2.  It identifies and skips "trusted proxies" to find the leftmost external IP address.
3.  It falls back to `X-Real-IP` or the direct `RemoteAddr` if proxy headers are missing or untrusted.

## Edge Cases and Error Handling
*   **File Upload Limits:** The system uses a `LimitedReaderWithError` to monitor data streams. If a user attempt to upload data exceeding the defined limit, the system terminates the read and returns a specific `ErrSizeLimitExceeded` error.
*   **GIF Animation Limits:** To optimize performance, the system can count the frames in a GIF without fully decoding the image into memory. This allows the system to reject excessively long animations early.
*   **Unicode Normalization:** To prevent issues where filenames look identical but are encoded differently (e.g., macOS NFD vs. Linux NFC), the system normalizes all filenames to the NFC form.
*   **Usage Metric Rounding:** For business reporting, numerical values (like message counts or storage usage) are rounded to the nearest significant digit (e.g., rounding 1234 to 1000) to provide clean, high-level metrics.


---

## Summary

This documentation describes the user workflows and business processes supported by the `server/channels/utils` module. This module provides the core logic for license management, content rendering, security validation, and system configuration adjustments.
