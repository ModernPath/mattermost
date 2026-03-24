# Configuration

## Type

infrastructure

## Layer

configuration

## Responsibilities

- Load and merge server configuration from files, environment, and defaults.
- Apply database-backed config migrations where applicable (`server/config/migrations`).
- Expose typed settings to the rest of the server (service settings, email, file storage, etc.).

## Key paths

| Path | Role |
|------|------|
| `server/config/` | Config package, migrations, store integration |

## Technologies

Go, SQL migrations for config (see tree under `server/config/migrations`).

## Dependencies

- **Used by:** All subsystems that read `*model.Config` / service settings.
