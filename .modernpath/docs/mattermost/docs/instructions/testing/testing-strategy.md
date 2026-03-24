# Testing strategy (overview)

**Tier:** instructions  
**Angle:** testing

This repository uses **layered testing**: fast Go tests close to code, API integration tests against handlers, and browser E2E for critical UX. Exact commands live in repository `Makefile`s and package READMEs; this page orients agents and contributors.

## Layers

| Layer | Typical location | Purpose |
|-------|------------------|---------|
| Unit / package | `server/.../*_test.go` | Pure logic, store behavior with mocks |
| API / integration | `server/channels/api4/*_test.go`, `apitestlib` | HTTP contracts, permissions, error paths |
| Store | `server/channels/store/...` | SQL behavior, layers (with test DB as configured) |
| E2E | `e2e-tests/cypress/`, `e2e-tests/playwright/` | Full stack, accessibility, visual checks |

## Principles

- Prefer testing **behavior** (HTTP status, JSON shape, store side effects) over implementation details.
- Reuse shared helpers (`apitestlib`, Playwright fixtures) instead of duplicating setup.
- Enterprise-only paths may require build tags or license stubs; see server docs and `Makefile` targets.

## Related

- [Testing conventions](testing-conventions.md)
- Subsystem: [E2E testing](../../../subsystems/e2e-testing.md)
- [Documentation maintenance](../../../DOCUMENTATION_MAINTENANCE.md)
