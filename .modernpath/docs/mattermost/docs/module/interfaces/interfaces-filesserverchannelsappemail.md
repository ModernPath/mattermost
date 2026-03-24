# Interfaces: server/channels/app/email

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/email`

---

# Interfaces Documentation: `server/channels/app/email`

## Overview
This module provides a Go-based service interface for managing transactional email operations within the Mattermost Channels Core subsystem. It acts as a facade for email construction, rendering, and delivery, integrating with external mail services, internal configuration stores, and template engines. The module does not expose REST or GraphQL endpoints directly but provides a programmatic Go API (`ServiceInterface`) for other internal services to interact with.

## Public Service Interface (Go API)

The primary integration point is the `ServiceInterface` (implemented by the `Service` struct), which defines the contract for email operations.

### Lifecycle and Configuration
*   **`NewService(config ServiceConfig) (*Service, error)`**
    *   **Purpose:** Constructor that initializes the Email Service, sets up rate limiters, and starts the email batching job.
    *   **Integration:** Initializes dependencies (Store, License, Templates) and configures rate limiting.
*   **`Stop()`**
    *   **Purpose:** Gracefully shuts down the email batching service.
    *   **Side Effects:** Stops background processes.

### Transactional Email Operations
The following methods are exposed to send specific types of transactional emails. All methods return `error` (or `*model.AppError` for batching) to indicate success or failure.

*   **`SendWelcomeEmail(user *model.User, teamName *string, email string, siteURL string, verified bool, token string) error`**
    *   **Purpose:** Sends a welcome email to new users.
    *   **Behavior:** Includes verification links if required and app download links if configured.
*   **`SendCloudWelcomeEmail(email, siteURL string) error`**
    *   **Purpose:** Sends a specialized welcome email for cloud workspace invitations.
*   **`SendVerifyEmail(user *model.User, email string, siteURL string, redirect string) error`**
    *   **Purpose:** Sends an email to verify a user's email address, optionally with a redirect URL.
*   **`SendEmailChangeVerifyEmail(user *model.User, newEmail string, siteURL string, token string) error`**
    *   **Purpose:** Sends a verification email to a new address when a user attempts to change their email.
*   **`SendEmailChangeEmail(user *model.User, newEmail, oldEmail, siteURL string) error`**
    *   **Purpose:** Sends a notification to the old email address informing the user of an email change.
*   **`SendChangeUsernameEmail(user *model.User, newUsername, siteURL string) error`**
    *   **Purpose:** Sends an email notification confirming a username change.
*   **`SendSignInChangeEmail(user *model.User, service, siteURL string) error`**
    *   **Purpose:** Sends an email notifying the user of a change in their sign-in method (e.g., password, SSO).

### Notification Batching Interface
*   **`InitEmailBatching()`**
    *   **Purpose:** Initializes and starts the email batching background job if enabled in configuration.
*   **`AddNotificationEmailToBatch(userID string, post *model.Post, teamName string) *model.AppError`**
    *   **Purpose:** Adds a notification to the asynchronous batching queue.
    *   **Integration:** Pushes to a buffered channel; if the buffer is full, it falls back to immediate sending.

### Content Generation Utilities
*   **`GetMessageForNotification(post *model.Post, user *model.User, translateFunc i18n.TranslateFunc) string`**
    *   **Purpose:** Generates the HTML message body for notification emails, handling text, file attachments, and markdown conversion.
    *   **Integration:** Interacts with the database to retrieve file info.
*   **`GenerateHyperlinkForChannels(message string, channelLinks map[string]string) (string, error)`**
    *   **Purpose:** Converts channel mentions (e.g., `~channel-name`) in messages into HTML hyperlinks.
    *   **Integration:** Interacts with the database to fetch channel information.
*   **`ProcessMessageAttachments(post *model.Post) []*EmailMessageAttachment`**
    *   **Purpose:** Converts post message attachments into a format suitable for email rendering.

## External Service Integrations

### SMTP / Mail Delivery
*   **Library:** `github.com/mattermost/mattermost/server/v8/platform/shared/mail`
*   **Configuration:** The `mailServiceConfig()` function constructs a `mail.SMTPConfig` struct based on the service's current configuration.
*   **Behavior:** The service relies on this shared library to handle the actual transmission of emails (side effects: `http`).

### Rate Limiting
*   **Library:** `github.com/throttled/throttled/v2` (with `memstore`)
*   **Algorithm:** GCRA (Generic Cell Rate Algorithm)
*   **Configuration:**
    *   **Rate:** 60 emails per minute.
    *   **Burst:** 20 emails.
    *   **Hourly Limit:** 20 emails per hour.
*   **Implementation:** Configured in `setUpRateLimiters` within `service.go`.

### Sanitization
*   **Library:** `github.com/microcosm-cc/bluemonday`
*   **Purpose:** Used to sanitize HTML content within email bodies to prevent security issues (e.g., stripping `<a>` tags in guest invitation messages).

## Internal Integration Points

### Database Store
*   **Interface:** `store.Store`
*   **Usage:**
    *   Retrieving user preferences for batching intervals.
    *   Checking user activity (viewed channels) to suppress unnecessary notifications.
    *   Fetching file metadata and channel information for notification content generation.

### Template Engine
*   **Interface:** `templates.Container`
*   **Usage:** Renders HTML email bodies using templates. The `NewEmailTemplateData` method (visible in mocks) prepares data for this engine.

### Asynchronous Messaging (Internal)
*   **Component:** `EmailBatchingJob`
*   **Mechanism:** Uses a buffered Go `channel` to accept incoming `batchedNotification` objects.
*   **Flow:** `AddNotificationEmailToBatch` -> `EmailBatchingJob.Add` (Channel) -> `EmailBatchingJob.handleNewNotifications` (Consumer).

## Error Handling

The module uses a combination of standard Go error handling and domain-specific errors.

*   **Sentinel Errors:** Defined in `errors.go` for specific failure modes (e.g., token creation, rate limiting).
*   **Return Types:**
    *   Standard `error` for most service methods (e.g., `SendWelcomeEmail`).
    *   `*model.AppError` for batching operations (e.g., `AddNotificationEmailToBatch`).
*   **Wrapping:** Uses the `github.com/pkg/errors` package for wrapping errors with context.

## Protocols

*   **SMTP:** The underlying protocol for email delivery, abstracted by the `github.com/mattermost/mattermost/server/v8/platform/shared/mail` package.
*   **HTTP:** Used implicitly by the underlying mail service for sending emails (indicated by `side_effects: http` in analysis).

## API Versioning
*   **Status:** Not determined from available code. The module exposes a Go interface without explicit versioning in the provided code segments.


---

## Summary

# Interfaces Documentation: `server/channels/app/email`
