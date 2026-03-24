# Data Persistence

**Category:** data

Manages SQL database interactions for storing and retrieving core entities like users, channels, teams, and posts.

## Implementations

### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Data Persistence in Channels Core

### `server/channels/doc/help/README.md`
Redirects users to the official Mattermost documentation website.




**Key Files:**
  - `server/channels/doc/help/README.md`


### E2E Testing

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Data Persistence in E2E Testing

### `e2e-tests/cypress/utils/webhook_utils.js`
Generates structured JSON payloads for interactive dialogs and forms used in webhook E2E testing.

**Key functions:** `createDialog`, `createFormResponse`, `createElement`, `getFullDialog`, `getSimpleDialog`

### `e2e-tests/cypress/webhook_serve.js`
Provide a mock HTTP server to simulate webhook, dialog, and OAuth responses during E2E testing.

**Key functions:** `ping`, `doSetup`, `postSendOauthCredentials`, `getStartOAuth`, `getCompleteOauth`



**Key Files:**
  - `e2e-tests/cypress/utils/webhook_utils.js`
  - `e2e-tests/cypress/webhook_serve.js`


### Platform Services

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Data Persistence in Platform Services

### `files/CHANGELOG.md`
To redirect users to the external product documentation for the Mattermost changelog.


### `server/docker-compose.makefile.yml`
To provide a standardized local development environment with all necessary backing services.


### `server/docker-compose.pgvector.yml`
To enable the use of the pgvector extension in the PostgreSQL database for vector search features.




**Key Files:**
  - `files/CHANGELOG.md`
  - `server/docker-compose.makefile.yml`
  - `server/docker-compose.pgvector.yml`


---
*Exported from ModernPath on 2026-03-24*
