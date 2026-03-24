# Observability

**Category:** infrastructure

Metrics, structured logging, telemetry, and enterprise observability hooks. Surfaces operational visibility for WebSockets, jobs, and product usage without replacing external APM tooling.

## Subsystems

- [Platform Services](../subsystems/platform-services.md)
- [Enterprise Features](../subsystems/enterprise-features.md) (enterprise metrics where licensed)
- [Channels Core](../subsystems/channels-core.md) (instrumentation call sites)

## Key paths

- `server/platform/services/telemetry/`
- `server/public/shared/mlog/` (logging types)
- Enterprise metrics under `server/enterprise/metrics/` where applicable
