# API Specifications

Defines the API contracts and schemas, likely used for client generation and documentation.

## Type
interface

## Layer
interface

## Responsibilities
- Define and document the structure of all HTTP endpoints, including paths, methods, parameters, and request bodies.
- Specify data schemas for requests and responses to ensure type safety and consistency across the platform.
- Enforce and document permission requirements and authentication mechanisms for every API operation.
- Provide a centralized source of truth for API versioning and deprecation (e.g., Minimum server version annotations).
- Describe error responses and standard HTTP status codes for various failure scenarios.

## Technologies

Go HTTP handlers (Gorilla Mux) in `server/channels/api4`; OpenAPI sources for published reference live under `api/` — see [OpenAPI API reference](openapi-api-reference.md).

## Related

- Runtime handlers and routing: `server/channels/api4/`
- Published OpenAPI YAML: [openapi-api-reference](openapi-api-reference.md)
