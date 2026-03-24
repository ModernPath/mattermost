# mmctl CLI

## Type

tooling

## Layer

operator / developer interface

## Responsibilities

- Provide a command-line interface to Mattermost REST APIs for automation and operations.
- Offer commands for users, teams, channels, posts, plugins, and licensing (see `server/cmd/mmctl/commands`).

## Key paths

| Path | Role |
|------|------|
| `server/cmd/mmctl/` | CLI entrypoint, `main`, `commands`, `client` |
| `server/cmd/mmctl/docs/` | Generated documentation |

## Technologies

Go, Cobra-style command layout (see module).

## Dependencies

- **Depends on:** [REST API](../capabilities/rest-api.md) (same semantics as HTTP API v4).
