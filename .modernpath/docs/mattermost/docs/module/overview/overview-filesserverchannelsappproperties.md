# Overview: server/channels/app/properties

**Tier:** module
**Angle:** overview
**Target:** `server/channels/app/properties`

---

# Module Overview: Properties Service

## Executive Summary
The Properties module provides a centralized system for managing dynamic metadata and attributes within the Channels Core subsystem. It enables the definition of structured data through "Property Groups" and "Property Fields," and manages the storage of actual data points via "Property Values." This service layer abstracts the complexity of data persistence, offering a robust interface for creating, reading, updating, and deleting properties while ensuring data consistency through validation and caching mechanisms.

The module delivers value by supporting high-performance data access through an in-memory caching strategy for group definitions and by enforcing business rules such as cascading deletions and data integrity checks. It is designed to handle both built-in system properties and dynamic extensions (such as those from plugins), providing a flexible foundation for attribute management without requiring direct database schema changes for new metadata types.

## Business Purpose and Goals
**Business purpose not explicitly documented in the codebase.** The code focuses on the technical implementation of a property management framework rather than defining specific business objectives or user-facing goals.

## Key Capabilities and Features

Based on the implemented code, the module provides the following capabilities:

*   **Dynamic Property Management**
    *   **Group Management:** Supports the registration and retrieval of property groups, including built-in groups initialized at startup and dynamic groups registered at runtime (e.g., by plugins).
    *   **Field Definition:** Manages the definition of property fields (attributes), including creation, updates, and deletion. It supports counting fields to distinguish between active records and those including soft-deleted items.
    *   **Value Storage:** Handles the storage of actual data values associated with specific targets and fields. It supports batch operations for efficient bulk data handling.

*   **Data Integrity and Validation**
    *   **Dependency Validation:** Ensures that all required data storage components (Group, Field, and Value stores) are correctly initialized before the service starts.
    *   **Cascading Deletions:** Enforces workflow rules where deleting a Property Field automatically triggers the deletion of all associated Property Values to prevent orphaned data.
    *   **Group Membership Verification:** Validates that a field belongs to a specific group before allowing deletion operations.

*   **Performance Optimization**
    *   **Caching Layer:** Utilizes a thread-safe in-memory cache (`sync.Map`) for Property Groups to reduce database load and speed up access to frequently accessed metadata.
    *   **Index Optimization:** Enforces constraints in search operations (e.g., requiring a GroupID) to ensure efficient database index usage.

## Target Audience/Users
**Not explicitly documented** in the codebase.

## Business Domain Context
This module operates within the **Channels Core** subsystem. It serves as the infrastructure for defining and storing extensible metadata. The domain model is organized into three hierarchical layers:
1.  **Property Groups:** Collections or categories of properties.
2.  **Property Fields:** Definitions of specific attributes or metadata keys within a group.
3.  **Property Values:** The actual data content assigned to specific targets (entities) for a given field.

## High-Level Architecture

The system follows a Service Layer pattern with Dependency Injection. The `PropertyService` acts as the central orchestrator, coordinating between an in-memory cache and underlying data stores.

```mermaid
graph TD
    Config[ServiceConfig] -->|Provides Dependencies| Service[PropertyService]
    
    subgraph "Properties Service Layer"
        Service
        Cache[groupCache<br/>(In-Memory)]
    end
    
    subgraph "Data Persistence Layer"
        GroupStore[PropertyGroupStore]
        FieldStore[PropertyFieldStore]
        ValueStore[PropertyValueStore]
    end
    
    Service <-->|Reads/Writes| Cache
    Service <-->|Access| GroupStore
    Service <-->|Access| FieldStore
    Service <-->|Access| ValueStore
```

**Component Descriptions:**
*   **PropertyService:** The main entry point for business logic, handling CRUD operations for groups, fields, and values.
*   **ServiceConfig:** A configuration structure used to inject store dependencies into the service during initialization.
*   **groupCache:** An in-memory cache used to store Property Group definitions to minimize database queries.
*   **Stores (PropertyGroupStore, PropertyFieldStore, PropertyValueStore):** Interfaces responsible for the actual persistence and retrieval of data from the database.

## Technology Stack Summary
*   **Language:** Go
*   **Concurrency:** `sync` package (specifically `sync.Map`) for thread-safe caching.
*   **Testing Framework:** `testify` (for mocking and assertions in unit tests).
*   **Data Models:** Relies on `model` package structures (e.g., `model.PropertyField`, `model.PropertyGroup`).

## Key Metrics or Scale Information
**Not determined from available code.** The provided files do not contain configuration settings or comments defining specific performance metrics, throughput limits, or data scale requirements.


---

## Summary

# Module Overview: Properties Service
