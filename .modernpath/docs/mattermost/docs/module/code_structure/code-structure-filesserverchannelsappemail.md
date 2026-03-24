# Code Structure: server/channels/app/email

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/email`

---

# Code Structure Documentation: `server/channels/app/email`

## Overview
The `email` module is a core component of the Channels subsystem, responsible for the construction, rendering, and delivery of transactional emails and notification digests. It operates as a service layer that abstracts SMTP complexities, provides rate limiting, and implements an asynchronous batching mechanism to aggregate user notifications.

## Directory Structure & File Organization

The module is organized into a flat structure within the package, with a dedicated subdirectory for generated mocks.

- **`email.go`**: The primary implementation of the email service. Contains logic for specific email workflows (verification, password changes, welcome sequences) and utilizes HTML templates.
- **`service.go`**: Defines the `Service` struct, `ServiceInterface`, and initialization logic. Acts as a facade and coordinator for dependencies like rate limiters and the batching job.
- **`email_batching.go`**: Implements the background worker and logic for aggregating multiple notifications into a single digest email.
- **`notification_email.go`**: Provides utilities for transforming Markdown posts and message attachments into email-safe HTML.
- **`utils.go`**: Contains configuration mappers that translate application settings into SMTP-compatible structures and determine tracking identifiers.
- **`errors.go`**: Defines package-level sentinel errors for consistent error checking.
- **`mocks/`**: Contains auto-generated mock implementations of the `ServiceInterface` for unit testing.
- **Test Files**:
    - `email_test.go`: Integration tests for email sending and SMTP interactions.
    - `email_batching_test.go`: Unit tests for the notification aggregation logic.
    - `notification_email_test.go`: Tests for attachment and Markdown rendering.
    - `helper_test.go`: A robust `TestHelper` suite for setting up database and service state.
    - `main_test.go`: Entry point for the package test suite.

## Key Components & Responsibilities

### 1. The Service Facade (`Service`)
Defined in `service.go` and implemented across `email.go` and `utils.go`, the `Service` struct is the central entry point.
- **Responsibilities**: Coordinating with the `Store`, managing configuration, and providing a public API (`ServiceInterface`) for other modules to trigger emails.
- **Patterns**: Dependency Injection, Facade, Interface Segregation.

### 2. Email Batching Engine (`EmailBatchingJob`)
Located in `email_batching.go`, this component manages the lifecycle of pending notifications.
- **Data Structures**: 
    - `batchedNotification`: Internal struct representing a queued notification event.
    - `EmailBatchingJob`: Manages a buffered channel for incoming notifications and a map of pending emails per user.
- **Workflow**: Uses a background worker to periodically check if a user's batching interval (default 15 minutes) has elapsed before sending a digest.

### 3. Content Formatter
Implemented in `notification_email.go`, this component handles data transformation.
- **Responsibilities**: Converting Markdown to HTML, sanitizing input using `bluemonday`, and formatting `model.MessageAttachment` into `EmailMessageAttachment` for row-based email layouts.
- **Patterns**: Helper/Utility, Data Transformation.

## Dependency Graph

### Internal Dependencies
The module relies heavily on other platform and channel components:
- `server/public/model`: Core data structures (User, Post, Token).
- `server/v8/channels/store`: Database access for user preferences and channel state.
- `server/v8/platform/shared/mail`: Low-level SMTP delivery.
- `server/v8/platform/shared/templates`: HTML template rendering engine.
- `server/public/shared/i18n`: Internationalization and translation.

### External Dependencies
- `github.com/pkg/errors`: Error wrapping and context.
- `github.com/throttled/throttled/v2`: GCRA-based rate limiting (60/min, 20/hr).
- `github.com/microcosm-cc/bluemonday`: HTML sanitization.
- `github.com/stretchr/testify`: Testing assertions and mocking.

## Architectural Patterns

### Rate Limiting
The service implements in-memory rate limiting within `service.go` using the `throttled` package. It enforces constraints on email frequency to prevent spam and system abuse.

### Background Worker (Producer-Consumer)
The batching system uses a buffered channel as a queue. `AddNotificationEmailToBatch` acts as the producer, while the `EmailBatchingJob`'s internal loop acts as the consumer, processing notifications asynchronously.

### Sentinel Errors
Centralized in `errors.go`, the module uses predefined error variables (e.g., for token creation or rate limit hits) to allow callers to perform specific error handling without string parsing.

## Relationship Diagram

```mermaid
graph TD
    subgraph Email Module
        S[Service] --> B[EmailBatchingJob]
        S --> U[Utils]
        S --> NF[Notification Formatter]
        B --> P[Pending Notifications Map]
    end

    subgraph External/Shared
        S --> Mail[Shared Mail Service]
        S --> Templ[Templates Container]
        S --> Store[Channels Store]
        NF --> Blue[Bluemonday Sanitizer]
    end

    AppCore --> S
    S -- "Triggers" --> Mail
```

## Entry Points & Configuration
- **Initialization**: `NewService(config ServiceConfig)` in `service.go` is the primary constructor. It validates dependencies (Store, Config, License) and starts the batching background process.
- **Configuration**: The service maps internal `model.Config` settings to `mail.SMTPConfig` via `mailServiceConfig` in `utils.go`. Key settings include `ReplyToAddress` and `AppDownloadLink`.
- **Mocks**: Mock generation is controlled by `.mockery.yaml`, targeting the `ServiceInterface` for use in cross-package testing.


---

## Summary

# Code Structure Documentation: `server/channels/app/email`
