# OpenAPI API reference (published docs)

## Type

interface

## Layer

documentation / contract

## Responsibilities

- Host **OpenAPI** YAML sources for the public HTTP API as published on developers.mattermost.com.
- Build and validate the combined spec (`make build` in `api/`), distinct from the **runtime** Go handlers in `server/channels/api4`.

## Key paths

| Path | Role |
|------|------|
| `api/v4/source/*.yaml` | Route and schema definitions per area |
| `api/README.md` | Build and contribution workflow |

## Technologies

OpenAPI 3.x, ReDoc, YAML.

## Dependencies

- **Aligns with:** [API specifications](api-specifications.md) (runtime) and [REST API](../capabilities/rest-api.md) capability.
- **Note:** Playbooks-related fragments may be pulled at build time per `api/README.md`.
