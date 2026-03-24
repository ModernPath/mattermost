# Public model & plugin SDK

## Type

integration

## Layer

shared contracts

## Responsibilities

- Define stable domain types (`model.*`) used by the server, clients, and plugins.
- Expose the **plugin API** (`pluginapi`) and plugin host interfaces for `mattermost-plugin` builds.
- Provide shared utilities (e.g. logging types, SQL helpers) consumed by `server/public`.

## Key paths

| Path | Role |
|------|------|
| `server/public/model/` | Domain structs and API constants |
| `server/public/pluginapi/` | Plugin-facing API surface |
| `server/public/plugin/` | Plugin host, manifest, and tooling |

## Technologies

Go modules (`server/public/go.mod`).

## Dependencies

- **Consumed by:** [Channels Core](channels-core.md), plugins, and client SDKs.
- **See also:** [Plugin System](../capabilities/plugin-system.md), [Plugin pattern](../patterns/plugin-pattern.md).
