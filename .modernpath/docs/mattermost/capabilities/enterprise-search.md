# Enterprise Search

**Category:** search

Integrates with Elasticsearch and OpenSearch to manage search engine connections, index templates, and data indexing for posts and files.

## Implementations

### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Enterprise Search in Channels Core

### `server/channels/doc/help/README.md`
Redirects users to the official Mattermost documentation website.




**Key Files:**
  - `server/channels/doc/help/README.md`


### E2E Testing

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Enterprise Search in E2E Testing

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

## Enterprise Search in Platform Services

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
