# Org-Memory Plugin E2E Tests

## E2E Test Location
`e2e-tests/playwright/specs/functional/plugins/org_memory/`

## Test Files
- `org_memory_installation.spec.ts` - Plugin install/activation, app bar icon visibility
- `org_memory_commands.spec.ts` - /ask slash command, WebSocket thread summary events
- `org_memory_rhs.spec.ts` - RHS panel open/close, query submission, loading states, citations, follow-up queries, new conversation reset

## Helper Files
- `helpers/test-setup.ts` - `setupOrgMemoryTest()`, `openOrgMemoryRhs()`, `submitQueryInRhs()`
- `helpers/mock-org-memory-api.ts` - Route interception mocks for all plugin API endpoints

## How to Run
```bash
cd e2e-tests/playwright
npm install                    # Install dependencies (includes @playwright/test)
npx playwright install         # Install browser binaries
# Requires a running Mattermost server with org-memory plugin installed
npx playwright test specs/functional/plugins/org_memory/ --project=chrome
```

## Prerequisites
1. Running Mattermost server on localhost:8065 (or configured PW_BASE_URL)
2. org-memory plugin built and installed/enabled on the server
3. Playwright dependencies installed (`npm install` in e2e-tests/playwright/)
4. Playwright browsers installed (`npx playwright install`)

## Key Design Pattern
All tests use Playwright's `page.route()` for API interception - no real Gemini API key needed. The `setupOrgMemoryTest()` helper handles server config, plugin activation, and page navigation. Tests that need the plugin but it's not installed will `test.skip()` gracefully.

## Tags
- `@smoke` - Installation test only
- `@org-memory` - All org-memory tests

## Selective Run Examples
```bash
npx playwright test --grep @org-memory --project=chrome
npx playwright test specs/functional/plugins/org_memory/org_memory_rhs.spec.ts --project=chrome
```

## Critical Bug Found: CSRF Token Missing
The webapp bundle (`webapp/dist/main.js`) was missing the `X-CSRF-Token` header in its `fetch()` POST requests to the plugin API. This caused Mattermost's CSRF protection to reject the requests as unauthenticated. Fixed by adding `"X-CSRF-Token": (document.cookie.match(/MMCSRF=([^;]+)/)||[])[1]||""` to the fetch headers.

## Exploratory Testing Notes (2026-03-27)
- Plugin binary only implements `/api/v1/query` POST endpoint (other spec'd routes return 404)
- Slash command `/ask` is NOT registered by the deployed plugin binary
- The deployed plugin tarball (`server/data/plugins/org-memory.tar.gz`) was built on Mar 24
- Plugin source code (Go files) lives in gitignored `server/plugins/org-memory/server/` directory
- pgvector extension must be manually installed in PostgreSQL for embeddings to work
- Password field in Mattermost login form uses `name="password-input"` not `name="password"`