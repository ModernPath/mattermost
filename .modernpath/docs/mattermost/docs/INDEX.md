# Documentation index

Documentation is organized by **tier** (abstraction) and **angle** (perspective). **Curated** entry points live next to this file under the parent folder; **generated** tier trees live in the subfolders below.

## Curated navigation (start here)

| Resource | Description |
|----------|-------------|
| [Capabilities](../capabilities/INDEX.md) | Cross-cutting product capabilities |
| [Capability → paths](../capabilities/CROSS_REFERENCE.md) | Jump table to primary `server/` paths |
| [Patterns](../patterns/INDEX.md) | Implementation patterns |
| [Subsystems](../subsystems/INDEX.md) | Tier-2 component boundaries and key paths |
| [Project README](../README.md) | Product overview |
| [Tech stack](../tech-stack.md) | Languages and major dependencies |
| [Glossary](../GLOSSARY.md) | Terms (Hub, Store, api4, …) |
| [Quick reference](../QUICK_REFERENCE.md) | Top-level directory map |
| [Documentation maintenance](../DOCUMENTATION_MAINTENANCE.md) | Curated vs generated, editing conventions |
| [ADRs](architecture/adr/README.md) | Optional architecture decision records |

### Provenance

- **`docs/module/`**, **`docs/subsystem/`**, **`docs/architecture/`**: largely auto-generated; filenames may use compressed path stems. Treat as **hints** until reviewed.
- **`capabilities/`**, **`patterns/`**, **`subsystems/`**: maintained summaries intended for agents and humans.

## Tiers (generated trees)

| Tier | Description |
|------|-------------|
| architecture | High-level system design |
| subsystem | Per-subsystem analysis (legacy batch; see also `subsystems/*.md`) |
| module | Package-level drill-down |
| instructions | Coding guidelines |

## Contents

### Architecture

- [code_structure](architecture/code_structure/)
- [data_models](architecture/data_models/)
- [interfaces](architecture/interfaces/)
- [overview](architecture/overview/)
- [use_cases](architecture/use_cases/)

### Subsystem (generated)

- [code_structure](subsystem/code_structure/)
- [data_models](subsystem/data_models/)
- [interfaces](subsystem/interfaces/)
- [overview](subsystem/overview/)
- [use_cases](subsystem/use_cases/)

### Module

- [code_structure](module/code_structure/)
- [data_models](module/data_models/)
- [interfaces](module/interfaces/)
- [overview](module/overview/)
- [use_cases](module/use_cases/)

### Instructions

- [architecture](instructions/architecture/)
- [conventions](instructions/conventions/)
- [patterns](instructions/patterns/)
- [style](instructions/style/)
- [testing](instructions/testing/)
