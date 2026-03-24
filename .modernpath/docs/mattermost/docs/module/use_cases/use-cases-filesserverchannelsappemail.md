# Use Cases: server/channels/app/email

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/email`

---

# Use Cases Documentation: Channels Email Module

This documentation describes the user workflows and business processes implemented within the `server/channels/app/email` module.

## Overview
The Email module manages the generation, formatting, and delivery of transactional and notification emails. It facilitates core user lifecycle events (onboarding, security changes) and engagement via batched notifications of system activity.

## User Roles and Personas
The following roles are explicitly identified through role-based logic (e.g., `GetTrackFlowStartedByRole`) and specialized email workflows:

*   **First System Admin (`fa`)**: The initial administrator who sets up the workspace; receives specific tracking identifiers in invitation flows.
*   **System Admin (`sa`)**: Administrators responsible for inviting users and managing system settings.
*   **Standard User (`su`)**: Regular workspace members who receive notifications and manage their account settings.
*   **Guest User**: Limited-access users who receive specialized guest invitations with sanitized custom messages.
*   **New/Unverified User**: Users undergoing the onboarding process who must verify their email addresses.

## Key User Journeys and Workflows

### 1. User Onboarding & Verification
When a new user joins the system, the module manages their initial engagement and security validation.
*   **Welcome Sequence**: If enabled, the system sends a welcome email (`SendWelcomeEmail`). If the user is not yet verified, this email automatically includes a verification token and link.
*   **App Discovery**: If `AppDownloadLink` is configured, the welcome email includes links to download native applications.
*   **Email Verification**: Users receive a dedicated verification email (`SendVerifyEmail`) containing a secure token to confirm ownership of their email address.

### 2. Account Security & Management
Users receive immediate notifications when sensitive account changes occur to prevent unauthorized access.
*   **Email Address Change**: When a user updates their email, the system sends a verification link to the *new* address (`SendEmailChangeVerifyEmail`) and a notification to the *old* address (`SendEmailChangeEmail`) to alert them of the change.
*   **Credential/Method Updates**: Notifications are dispatched for username changes (`SendChangeUsernameEmail`), password changes, and modifications to sign-in methods (e.g., switching from password to SSO) via `SendSignInChangeEmail`.
*   **Account Deactivation**: Users receive a confirmation email when their account is deactivated (`SendDeactivateAccountEmail`).

### 3. Team & Guest Collaboration
Admins and users can expand the workspace by inviting others.
*   **Team Invitations**: Users can send invitations to join specific teams (`SendInviteEmails`). These emails include tracking parameters (`sbr`) identifying the inviter's role.
*   **Guest Invitations**: Specialized invitations for guests (`SendGuestInviteEmails`) allow for custom messages. The system enforces a business rule to sanitize HTML in these messages (e.g., stripping `<a>` tags) to ensure security.
*   **Cloud Workspace Invitations**: A specialized workflow exists for inviting users to cloud-hosted workspaces (`SendCloudWelcomeEmail`).

### 4. Notification Engagement (Email Batching)
To reduce noise, the system aggregates multiple notifications into a single digest.
*   **Notification Aggregation**: Instead of receiving an email for every message, notifications are queued (`AddNotificationEmailToBatch`).
*   **Activity-Based Suppression**: If a user views the relevant channel before the batch interval expires, the pending email notification is discarded to avoid redundant alerts.
*   **Customizable Intervals**: The system respects user-defined intervals for batching (e.g., 15 minutes, 1 hour). If no preference is set or the value is invalid, it defaults to a 15-minute window.

## Business Process Flows

### Notification Content Generation
The system transforms internal chat data into human-readable email content:
*   **Markdown to HTML**: Post content is converted from Markdown to HTML for email clients.
*   **Channel Hyperlinking**: Mentions of public channels (e.g., `~marketing`) are automatically converted into clickable hyperlinks that take the user directly to that channel in the web interface.
*   **Attachment Summarization**: If a post contains only files, the email generates a summary (e.g., "User sent 3 images" or "User sent 2 files").
*   **Rich Metadata**: Message attachments (like those from integrations) are processed to preserve colors, author information, and field layouts.

### Role-Based Tracking Flow
The system determines the context of an action based on the user's role to support analytics or onboarding workflows:
*   If the user is the **First Admin**, the flow is tagged as `fa`.
*   If the user is a **System Admin**, the flow is tagged as `sa`.
*   All other users are tagged as `su`.

## Edge Cases and Error Handling
*   **SMTP Failures**: The system explicitly checks for SMTP connection failures and returns errors if the mail server is unreachable.
*   **Batching Buffer Overflow**: If the internal queue for batched notifications is full, the system falls back to sending an immediate notification to ensure the user is informed.
*   **Configuration Constraints**: Welcome emails are suppressed if `DisableWelcomeEmail` is set to true, or if both email notifications and verification requirements are disabled.
*   **Rate Limiting**: The system enforces limits on email volume (60 per minute, 20 per hour) to prevent spamming and protect the reputation of the mail server.

## Permission and Access Control
*   **Administrative Actions**: Functions like `SendIPFiltersChangedEmail` are triggered by administrative configuration changes.
*   **Verification Enforcement**: The system enforces email verification by conditionally including tokens in welcome emails based on the `RequireEmailVerification` setting.
*   **Sanitization**: Input from users in guest invitations is sanitized to prevent XSS or malicious link injection.


---

## Summary

# Use Cases Documentation: Channels Email Module
