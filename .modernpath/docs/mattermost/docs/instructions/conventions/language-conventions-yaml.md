# Language Conventions: yaml

**Tier:** instructions
**Angle:** conventions


---

# Language Conventions: yaml

## 1. Naming Conventions
* **Filenames**: Use lowercase for configuration files.
* **Tool Configurations**: Use dot-prefixed filenames for tool-specific configurations (e.g., `.mockery.yaml`).
* **Resource Definitions**: While specific keys aren't visible, the file structure suggests a focus on service-specific naming (e.g., `cache` service configuration).

## 2. Code Organization
* **Co-location**: Place configuration files directly within the directory of the service or module they support (e.g., `.mockery.yaml` is located within `server/platform/services/cache/`).
* **Functional Segregation**: Separate YAML files by their specific role, such as API specifications, tool configuration, or job scheduling.

## 3. Import/Module Patterns
* No clear pattern observed.

## 4. Error Handling
* No clear pattern observed.

## 5. Type/Contract Patterns
* **API Specifications**: Use YAML to define API contracts and schemas for client generation and documentation.
* **Interface Mocking**: Use YAML to define the configuration for interface mock generation (specifically for the `mockery` tool in Go environments).

## 6. Idiomatic Patterns
* **Tool-Driven Automation**: Utilize YAML files as the primary source of truth for automation tools (e.g., configuring `mockery` to automatically generate Go test doubles).
* **Infrastructure as Code/Config**: YAML is the primary format for defining platform services infrastructure, including caching, search engine integration, and telemetry settings.


---

## Summary

Language-specific coding conventions for yaml in Mattermost Mattermost
