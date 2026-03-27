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