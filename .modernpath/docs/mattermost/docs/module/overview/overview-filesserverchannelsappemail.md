# Overview: server/channels/app/email

**Tier:** module
**Angle:** overview
**Target:** `server/channels/app/email`

---

# Module Overview: Email Service

## Executive Summary
The Email Service module is responsible for the creation, rendering, and delivery of transactional and notification emails within the Channels Core subsystem. It serves as the central communication layer for user lifecycle events, such as account verification, password changes, and welcome sequences, as well as for keeping users informed about channel activity. The system ensures reliable delivery by integrating with configuration services for settings retrieval and supports internationalization to reach a diverse user base.

To manage system load and user experience, the module implements rate limiting to prevent spam and a batching mechanism that aggregates multiple notifications into a single digest. This reduces email noise by respecting user activity and specific time intervals before sending updates.

## Business Purpose and Goals
The specific business goals or high-level mission statements are not explicitly documented in the codebase. However, based on the implemented workflows, the module serves the following functional purposes:
*   **Security & Verification:** Enforcing email verification requirements and notifying users of security-relevant changes (e.g., password or email updates).
*   **User Onboarding:** Facilitating the introduction of new users to the platform via welcome sequences and workspace invitations.
*   **Engagement:** Keeping users informed of relevant activities within their teams and channels through formatted notifications.

## Key Capabilities and Features

### Transactional Email Workflows
The module implements specific workflows for critical user actions:
*   **User Onboarding:** Sends welcome emails (`SendWelcomeEmail`) which may include verification tokens and app download links, depending on configuration. It also handles specialized cloud workspace invitations (`SendCloudWelcomeEmail`).
*   **Account Verification:** Manages the sending of verification emails (`SendVerifyEmail`) to confirm user email addresses.
*   **Security Notifications:** Automatically notifies users when sensitive account details change, including username changes (`SendChangeUsernameEmail`), email address changes (`SendEmailChangeEmail`), sign-in method changes (`SendSignInChangeEmail`), and IP filter updates (`SendIPFiltersChangedEmail`).
*   **Invitations:** Manages the distribution of invitations for both team members (`SendInviteEmails`) and guest users (`SendGuestInviteEmails`), including sanitizing HTML content to prevent security issues.

### Notification Management
*   **Email Batching:** Aggregates notification emails to reduce frequency. The system queues notifications per user and sends them in a batch after a configurable interval (defaulting to 15 minutes).
*   **Smart Suppression:** Batches are discarded if the user has already viewed the relevant channels, ensuring users are not spammed with information they have already seen.
*   **Content Formatting:** Converts Markdown posts into HTML suitable for email clients (`GetMessageForNotification`). It intelligently handles file attachments (distinguishing between images and other files) and converts channel mentions into hyperlinks.

### Operational Controls
*   **Rate Limiting:** Enforces strict limits on email volume to protect system resources, configured to 60 emails per minute and 20 emails per hour with a burst limit of 20.
*   **Configuration Validation:** Checks system settings (e.g., `DisableWelcomeEmail`, `RequireEmailVerification`) before attempting to send emails to ensure compliance with organizational policies.

## Target Audience/Users
The target audience is not explicitly documented in the code. However, the code distinguishes between different user roles (System Admin, First Admin, Standard User, Guest) for the purpose of tracking flows and permissions.

## Business Domain Context
This module operates within the "Channels Core" subsystem. The domain context inferred from the code models (Team, Channel, Post) and naming conventions indicates a collaboration or messaging platform environment. The service facilitates communication "out-of-band" (via email) to support the core real-time messaging functions.

## High-Level Architecture
The architecture follows a Service Layer pattern with background processing:

*   **Email Service (`Service`):** Acts as the central facade and coordinator. It holds dependencies for configuration, templates, and the data store.
*   **Background Worker (`EmailBatchingJob`):** Runs asynchronously to manage the queue of pending notifications. It checks for new items, manages timers based on user preferences, and triggers the sending of digests.
*   **Template Engine:** Utilizes HTML templates to render dynamic email content.
*   **Mail Gateway:** Interfaces with external SMTP services (with specific support for SendGrid categories) to deliver the rendered emails.

## Technology Stack Summary
*   **Languages:** Go (primary implementation), YAML (configuration).
*   **Core Libraries:**
    *   `html/template`: For rendering email bodies.
    *   `github.com/throttled/throttled`: For rate limiting algorithms (GCRA).
    *   `github.com/microcosm-cc/bluemonday`: For HTML sanitization.
    *   `github.com/pkg/errors`: For error handling.
*   **Internal Dependencies:** Relies on internal shared packages for `i18n` (internationalization), `model` (data structures), and `mail` (SMTP delivery).

## Key Metrics and Scale Information
*   **Rate Limits:** The service is configured to enforce a maximum of 60 emails per minute and 20 emails per hour, with a burst capacity of 20.
*   **Batching Buffer:** Uses a buffered channel to queue incoming notifications; if this buffer is full, the system falls back to sending immediate emails.
*   **Default Intervals:** The default batching interval for notifications is set to 15 minutes (900 seconds) if no user preference is configured.


---

## Summary

# Module Overview: Email Service
