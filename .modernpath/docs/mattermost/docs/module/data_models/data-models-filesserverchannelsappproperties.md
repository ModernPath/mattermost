# Data Models: server/channels/app/properties

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/properties`

---

# Data Models Documentation: Properties Module

This document details the data structures, entities, and persistence logic for the `server/channels/app/properties` module. This module manages dynamic metadata through a hierarchy of property groups, fields, and values.

## Overview

The Properties module provides a flexible schema-on-write system for associating metadata with various entities (targets) within the application. The data model is structured into three primary tiers:
1.  **Property Groups**: Logical containers for related metadata fields.
2.  **Property Fields**: Definitions of specific metadata attributes (e.g., name, target type).
3.  **Property Values**: The actual data entries associated with a field and a specific target.

## Entity Definitions

The module interacts with entities defined in the `github.com/mattermost/mattermost/server/public/model` package. While the full schema for these models is external to this module, the following attributes and behaviors are evidenced by the service-layer logic:

### PropertyGroup
*   **Purpose**: Represents a collection of property fields.
*   **Caching**: Cached in-memory using a `sync.Map` (`groupCache`) within the `PropertyService`.
*   **Key Attributes (evidenced)**:
    *   `Name`: Unique identifier used for lookups and caching.

### PropertyField
*   **Purpose**: Defines a metadata attribute belonging to a group.
*   **Key Attributes (evidenced)**:
    *   `ID`: Unique identifier for the field.
    *   `GroupID`: Reference to the parent `PropertyGroup`.
    *   `Name`: The name of the field.
    *   `TargetID` / `TargetType`: Defines the entity type this field is associated with.
    *   `DeleteAt`: Used to distinguish between "active" and "deleted" fields (soft-delete logic).

### PropertyValue
*   **Purpose**: Stores the specific value for a property field assigned to a target.
*   **Key Attributes (evidenced)**:
    *   `ID`: Unique identifier for the value record.
    *   `GroupID`: Reference to the parent group (required for index optimization).
    *   `FieldID`: Reference to the associated `PropertyField`.
    *   `TargetID` / `TargetType`: The specific entity instance the value belongs to.

## Relationships

Based on the service methods and store interfaces, the following relationships exist:

```mermaid
erDiagram
    PROPERTY-GROUP ||--o{ PROPERTY-FIELD : "contains"
    PROPERTY-GROUP ||--o{ PROPERTY-VALUE : "scopes"
    PROPERTY-FIELD ||--o{ PROPERTY-VALUE : "defines"
    PROPERTY-FIELD }|--|| TARGET : "associated with"
    PROPERTY-VALUE }|--|| TARGET : "belongs to"
```

*   **One-to-Many (Group to Field)**: A `PropertyGroup` contains multiple `PropertyFields`.
*   **One-to-Many (Field to Value)**: A `PropertyField` can have many `PropertyValues` across different targets.
*   **Cascading Deletion**: Deleting a `PropertyField` explicitly triggers the deletion of all associated `PropertyValues` via `DeletePropertyValuesForField`.
*   **Target Association**: Both Fields and Values are linked to targets via `TargetType` and `TargetID`.

## Persistence and Storage

The module utilizes a Repository pattern, delegating actual data operations to three specialized store interfaces:
*   `PropertyGroupStore`
*   `PropertyFieldStore`
*   `PropertyValueStore`

### Caching Strategy
The `PropertyService` implements a **Cache-Aside** pattern for `PropertyGroups`:
*   **Mechanism**: A thread-safe `sync.Map` (`groupCache`).
*   **Logic**: The `Group()` function first checks the cache by name. If not found, it retrieves the group from the `groupStore` and populates the cache.
*   **Pre-loading**: `RegisterBuiltinGroups` populates the cache at startup for standard system groups.

### Search and Indexing Constraints
The data model enforces specific constraints to ensure database performance:
*   **Mandatory GroupID**: Both `SearchPropertyFields` and `SearchPropertyValues` require a `GroupID` in their search options. This is explicitly enforced to ensure queries utilize database indexes efficiently.
*   **Soft Delete Support**: The `PropertyFieldStore` distinguishes between active and deleted records. `CountActivePropertyFieldsForGroup` filters out records where a deletion timestamp is present, while `CountAllPropertyFieldsForGroup` includes them.

## Data Validation Rules

*   **Dependency Integrity**: The `PropertyService` cannot be initialized if any of the three stores (`groupStore`, `fieldStore`, `valueStore`) are nil.
*   **Group Membership**: Before deleting a `PropertyField`, the service verifies that the field actually belongs to the provided `GroupID` (if one is supplied).
*   **Batch Operations**: The system supports atomic-like batch operations for creating, updating, and upserting `PropertyValues` and `PropertyFields`. Single-item updates (e.g., `UpdatePropertyValue`) are implemented as wrappers around batch operations.

## Data Migration Patterns
*Not determined from available code.* (No migration files were provided in the analysis data).


---

## Summary

# Data Models Documentation: Properties Module
