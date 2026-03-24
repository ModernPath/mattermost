# Service Layer Pattern

**Category:** infrastructure
**Status:** active
**Owner:** auto-discovered

# Service Layer Pattern

## What it is
In this codebase, the **Service Layer Pattern** serves as the primary orchestration engine, centralizing all business logic within the `app` directory (e.g., `server/channels/app`). It acts as a mandatory intermediary between the delivery layer—primarily the **REST API (`api4`)**—and the data persistence layer (**`store`**). Rather than allowing API controllers to manipulate the database directly, all operations are routed through the `App` struct or its specialized sub-services (like `EmailService` or `FileStore`), ensuring that business rules are applied consistently regardless of the entry point.

## How it works
The pattern is implemented as a thick coordination layer that manages the lifecycle of a request:
*   **Request Handling:** An API handler in `api4` receives a request, performs basic validation, and calls a method on the `App` layer (e.g., `app.CreatePostAsUser`).
*   **Orchestration:** The `app` layer coordinates multiple downstream dependencies. For instance, creating a post involves calling the `Store` to persist data, the `cache` service to invalidate relevant entries, and the `email` service to send notifications.
*   **State Management:** It handles complex, multi-step operations that require internal state or conditional logic, such as `deduplicateCreatePost`, which prevents race conditions before data reaches the store.
*   **Infrastructure Integration:** It integrates platform-level services located in `server/platform/services` (like `filestore` or `cache`) into the business workflow, abstracting the underlying infrastructure from the API.

## When to Use
*   **Complex Transactions:** When an action requires multiple database calls or affects different domains (e.g., updating a user profile while simultaneously logging an audit trail and clearing a session cache).
*   **Cross-Cutting Side Effects:** When an operation must trigger external actions like sending emails, pushing mobile notifications, or updating a search index.
*   **Logic Reuse:** When the same logic needs to be accessed by the REST API, a Command Line Interface (CLI), or internal background workers.

## When Not to Use
*   **Pure Data Utilities:** Simple data transformations or formatting that do not require access to state or services should reside in the `model` package or utility functions.
*   **Infrastructure Retries:** Low-level logic like SQL connection retries or database-specific optimizations should be handled within the `store/retrylayer` rather than the service layer.
*   **Simple Configuration Reads:** If a component only needs to read a static value from `server/config`, injecting the entire `App` service may be overkill.

## Key Benefits
*   **Decoupling:** The API layer remains thin and focused on transport concerns (HTTP status codes, JSON parsing), while the Store remains focused on query execution.
*   **Centralized Business Rules:** Prevents "logic leakage" where business rules are duplicated across different API endpoints, reducing the risk of inconsistent data states.
*   **Enhanced Testability:** By isolating logic in the `app` layer, developers can write unit tests that mock the `Store` interface (using `storetest/mocks`) to verify complex workflows without requiring a live database.
*   **Consistency:** Ensures that critical side effects (like cache invalidation) are never skipped, as they are baked into the service method rather than left to the discretion of the API caller.





## Adoptions (1)

### Channels Core

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

### Service Layer Pattern Implementation in Channels Core

The **Channels Core** subsystem implements the **Service Layer Pattern** by maintaining a strict separation between the transport layer (REST API) and the core business logic. This architecture ensures that the API controllers in the `api4` directory remain thin, primarily handling request parsing, authentication, and response formatting, while delegating all complex operations to the `App` layer.

#### Implementation Approach
The `api4` layer (e.g., `server/channels/api4/bot.go`) acts as the entry point for HTTP requests. Once a request is validated, the controller calls a corresponding method on the `App` struct. The `App` layer (located in the `app/` directory) orchestrates the business logic, interacts with the `store` (data repositories), and manages side effects like notifications or search indexing. This ensures that business rules—such as how a "Bot" is created or how "Access Control Policies" are applied—are centralized and reusable across different interfaces (e.g., REST API, CLI, or internal plugins).

#### Key Files
*   **`server/channels/api4/api.go`**: The central router that initializes the API surface and maps endpoints to controller functions.
*   **`server/channels/api4/bot.go` & `channel_bookmark.go`**: Representative API controllers that receive external input and call the underlying service methods (e.g., `app.CreateBot`).
*   **`server/channels/api4/access_control_local.go`**: Implements local API routes, demonstrating how the service layer can be accessed through different transport mechanisms (local sockets vs. network) while sharing the same business logic.
*   **`app/post.go` & `app/user.go` (referenced)**: The core service files where complex, multi-step operations like `CreatePostAsUser` reside, acting as the bridge between the API and the database.

#### Notable Aspects
*   **Local API Variation**: The use of `_local.go` files (like `bot_local.go`) allows administrative actions to bypass standard network authentication while still utilizing the same centralized business logic in the `App` layer, ensuring consistency.
*   **Orchestration**: The Service Layer in Channels Core is responsible for "heavy lifting" that spans multiple data models, such as deduplicating posts or managing audit log certificates (`audit_logging.go`), which involves both file system and database operations.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/files/README.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/agents.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/api.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/audit_logging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_test.go.enc`


---
*Exported from ModernPath on 2026-03-24*
