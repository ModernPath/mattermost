# Job Scheduler

Manages asynchronous background tasks including data migrations, notifications, cleanup processes, and data exports.

## Type
infrastructure

## Layer
application

## Responsibilities
- Orchestrate the lifecycle of background workers (start, stop, polling) to handle asynchronous tasks.
- Schedule recurring tasks based on time intervals (periodic/daily) and system configuration.
- Execute specific business logic for data-intensive or long-running operations (e.g., migrations, bulk exports, email resending).
- Manage job state persistence and transitions (claiming, progress tracking, error handling, retries) via the database store.
- Provide a framework for extending system functionality through pluggable worker and scheduler implementations.

## Key paths

| Path | Role |
|------|------|
| `server/channels/jobs/` | Worker implementations (migrations, exports, housekeeping) |
| `server/channels/jobs/schedulers.go` | Central scheduler registration; per-job `scheduler.go` under subdirs |

## Technologies

Go; job metadata and state persisted via the data store.

## See also

- [Background job processing](../capabilities/background-job-processing.md)
- [Capabilities: developer tooling](../capabilities/developer-tooling.md) (CLI and tooling are separate from in-process jobs)
