# E2E Testing

End-to-end testing infrastructure utilizing Playwright and Cypress to validate UI and system workflows.

## Type
testing

## Layer
testing

## Responsibilities

- Automate user interaction flows across Channels, System Console, and authentication using **Playwright** and **Cypress**.
- Run accessibility (a11y) checks (e.g. axe-core, ARIA snapshots) where configured.
- Support visual regression (screenshots / Percy) for Playwright flows as applicable.
- Bootstrap test data and server state via API clients (teams, users, channels).
- Provide page objects and shared helpers under each runner’s `lib` tree.

## Key paths

| Path | Role |
|------|------|
| `e2e-tests/playwright/` | Playwright specs, fixtures, page objects, server init helpers |
| `e2e-tests/cypress/` | Cypress integration tests and assets |
| `e2e-tests/Makefile` | Aggregate targets (see repo Makefile conventions) |

## Technologies

TypeScript/JavaScript, Playwright, Cypress; Node per each package’s `package.json`.

## See also

- [Testing strategy](../docs/instructions/testing/testing-strategy.md)
- [Quick reference](../QUICK_REFERENCE.md) (repo layout)
- Capability: [REST API](../capabilities/rest-api.md) (tests often drive the same HTTP surface)
