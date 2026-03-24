# Plugin System

**Category:** integration

Provides a secure API for plugins to interact with the application, allowing them to load configurations, register commands, and extend functionality.

## Implementations

### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Plugin System in Channels Core

### `server/channels/doc/help/README.md`
Redirects users to the official Mattermost documentation website.




**Key Files:**
  - `server/channels/doc/help/README.md`


### E2E Testing

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Plugin System in E2E Testing

### `e2e-tests/cypress/utils/webhook_utils.js`
Generates structured JSON payloads for interactive dialogs and forms used in webhook E2E testing.

**Key functions:** `createDialog`, `createFormResponse`, `createElement`, `getFullDialog`, `getSimpleDialog`

### `e2e-tests/cypress/webhook_serve.js`
Provide a mock HTTP server to simulate webhook, dialog, and OAuth responses during E2E testing.

**Key functions:** `ping`, `doSetup`, `postSendOauthCredentials`, `getStartOAuth`, `getCompleteOauth`



**Key Files:**
  - `e2e-tests/cypress/utils/webhook_utils.js`
  - `e2e-tests/cypress/webhook_serve.js`


### Job Scheduler

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Plugin System in Job Scheduler

### `server/channels/jobs/jobs_watcher.go`
Polls for pending jobs and dispatches them to registered workers for execution.

**Key functions:** `JobServer.MakeWatcher`, `Watcher.Start`, `Watcher.Stop`, `Watcher.PollAndNotify`

### `server/channels/jobs/product_notices/scheduler.go`
To calculate the next run time and manage the enabled state for the product notices job.

**Key functions:** `NextScheduleTime`, `MakeScheduler`

### `server/channels/jobs/schedulers.go`
Orchestrates the timing and execution of scheduled background jobs based on configuration and cluster state.

**Key functions:** `AddScheduler`, `Start`, `Stop`, `setNextRunTime`, `scheduleJob`



**Key Files:**
  - `server/channels/jobs/jobs_watcher.go`
  - `server/channels/jobs/product_notices/scheduler.go`
  - `server/channels/jobs/schedulers.go`


### Platform Services

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Plugin System in Platform Services

### `server/platform/services/remotecluster/README.md`
Documents the Remote Cluster Service architecture, features, and design patterns.




**Key Files:**
  - `server/platform/services/remotecluster/README.md`


---
*Exported from ModernPath on 2026-03-24*
