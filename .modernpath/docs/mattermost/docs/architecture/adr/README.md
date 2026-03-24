# Architecture Decision Records (ADR)

Optional **human-written** records for decisions that are hard to recover from code alone (multi-subsystem tradeoffs, protocol choices, security posture).

## When to add an ADR

- Changing WebSocket or clustering behavior visible to clients.
- Store interface or migration strategy affecting all teams.
- Replacing a major integration (search backend, file storage, push pipeline).

## When not to

- Routine bug fixes, single-file refactors, or anything fully described by a PR and tests alone.

## Template

Copy [TEMPLATE.md](TEMPLATE.md) to `adr/NNNN-short-title.md` with the next number.

## Relation to generated docs

ADRs are **curated** and live alongside **generated** architecture summaries under `docs/architecture/`. They do not replace OpenAPI or module-level generated files.

## See also

- [Documentation maintenance](../../../DOCUMENTATION_MAINTENANCE.md)
- [Architecture patterns](../instructions/architecture/architecture-patterns.md) (instructions tier)
