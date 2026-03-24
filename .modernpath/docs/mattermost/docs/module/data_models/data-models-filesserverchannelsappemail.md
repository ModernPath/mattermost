# Data Models: server/channels/app/email

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/email`

---

This document details the data structures and models within the `server/channels/app/email` module.

## Overview
The email module manages the data structures required for constructing, batching, and sending transactional and notification emails. It relies on internal Go structures to manage state for background batching jobs and to format rich content (like Markdown and attachments) for email clients.

## Data Structures

### Service Configuration
The following structures define the dependencies and configuration required to initialize the email service.

#### `ServiceConfig`
Defined in `service.go`, this struct aggregates the dependencies required by the `Service`.
- **ConfigService**: Interface for retrieving system settings.
- **Store**: Reference to the data storage layer (`store.Store`).
- **UserService**: Reference to user management logic.
- **License**: System license information.
- **TemplatesContainer**: Container for HTML email templates.

### Email Content Models
These structures are used to transform application data (posts, attachments) into formats suitable for email rendering.

#### `EmailMessageAttachment`
Defined in `notification_email.go`, this is an extended version of a standard message attachment tailored for email.
- **Attributes**: Contains processed HTML fields and metadata (like colors and author info) derived from `model.MessageAttachment`.

#### `FieldRow`
Defined in `notification_email.go`, used for layout purposes in HTML emails.
- **Purpose**: Represents a row of fields in a message attachment, typically grouping short fields into pairs.

#### `postData`
Defined in `email_batching.go`, this struct holds the specific data required to render a single post within a batched email.
- **Attributes**: Includes sender information, message content, and relevant URLs.

### Batching & Queueing Models
These structures manage the state of the asynchronous email batching system.

#### `batchedNotification`
Defined in `email_batching.go`, this internal structure represents a single notification event waiting to be processed.
- **UserID**: The recipient's identifier.
- **Post**: The `model.Post` object associated with the notification.
- **TeamName**: The name of the team where the activity occurred.

#### `EmailBatchingJob`
Defined in `email_batching.go`, this struct manages the state of the background batching task.
- **Buffer**: A buffered channel of `batchedNotification` items.
- **Pending Map**: A map tracking pending emails per user to aggregate multiple notifications into a single digest.

## Data Validation & Constraints

Based on the `service.go` and `email_batching.go` files, the following validation rules and constraints are enforced:

- **Rate Limiting**:
    - Per-minute limit: 60 emails.
    - Per-hour limit: 20 emails.
    - Maximum burst size: 20.
- **Batching Intervals**:
    - Default interval: 15 minutes (900 seconds) if the user preference (`PreferenceNameEmailInterval`) is missing or invalid.
- **Content Sanitization**:
    - Guest invitation messages must have HTML tags (specifically `<a>` tags) stripped to prevent XSS or rendering issues.
- **Initialization**:
    - The `Service` requires non-nil references for `Config`, `Store`, `License`, and `TemplatesContainer` during validation.

## Persistence & Storage
While this module interacts heavily with the database via the `store.Store` interface, the actual database schemas (SQL tables) are not defined within this specific module's files.

**Observed Store Interactions**:
- **User Preferences**: Retrieves `PreferenceNameEmailInterval` to determine batching frequency.
- **Channel/Team Data**: Retrieves metadata for generating hyperlinks and notification context.
- **Tokens**: Creates and retrieves tokens for email verification (`model.Token`).

## Entity Relationship Diagram (Internal Structures)

This diagram illustrates the relationships between the internal data structures defined in this module.

```mermaid
classDiagram
    class Service {
        +ServiceConfig config
        +EmailBatchingJob batchingJob
    }
    class ServiceConfig {
        +Store store
        +UserService userService
    }
    class EmailBatchingJob {
        +Map pendingNotifications
        +Channel batchingBuffer
    }
    class batchedNotification {
        +String UserID
        +Post post
        +String TeamName
    }
    class EmailMessageAttachment {
        +FieldRow[] Fields
        +String Color
    }
    class postData {
        +String SenderName
        +String Message
        +String URL
    }

    Service --> ServiceConfig : uses
    Service --> EmailBatchingJob : manages
    EmailBatchingJob "1" *-- "many" batchedNotification : buffers
    EmailMessageAttachment "1" *-- "many" FieldRow : contains
    batchedNotification ..> postData : transformed into
```

## Data Migration & Caching
- **Migrations**: No migration files or patterns were found in the provided code.
- **Caching**: No explicit caching strategies (e.g., Redis, Memcached) are implemented in this module; however, the `EmailBatchingJob` maintains an in-memory map of pending notifications for the duration of the batching interval.


---

## Summary

This document details the data structures and models within the `server/channels/app/email` module.
