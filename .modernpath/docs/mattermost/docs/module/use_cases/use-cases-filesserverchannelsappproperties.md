# Use Cases: server/channels/app/properties

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/properties`

---

# Use Cases Documentation: Property Management Subsystem

This document describes the user workflows and business processes implemented within the `server/channels/app/properties` module. This module provides a service layer for managing dynamic metadata through Property Groups, Fields, and Values.

## Overview

The Property Management subsystem allows the system and its extensions (such as plugins) to define, organize, and store dynamic attributes. It functions as a flexible metadata engine where attributes are grouped into logical containers, defined by specific fields, and populated with values.

## User Roles and Personas

*   **Not explicitly defined in code:** The provided data does not specify user roles (e.g., Admin, Member). The module operates as a service layer (`PropertyService`) typically invoked by other system components or API handlers.

## Key User Journeys and Workflows

### 1. Defining Metadata Structures (Groups and Fields)
Users (via system configuration or plugins) establish the structure of the metadata they wish to track.

*   **Registering Property Groups:** At startup or during runtime, the system registers "Built-in" or dynamic groups (e.g., for specific features or plugins).
    *   **Workflow:** The system calls `RegisterBuiltinGroups` or `RegisterPropertyGroup`. The group metadata is persisted and stored in a thread-safe `groupCache` for high-performance retrieval.
*   **Creating Property Fields:** Within a group, users define specific attributes.
    *   **Workflow:** The user creates a field via `CreatePropertyField`. This field acts as a template for data entry.
*   **Managing Field Lifecycle:** Users can update field definitions or remove them.
    *   **Workflow:** When a user invokes `DeletePropertyField`, the system performs a validation check to ensure the field belongs to the specified group. If validated, the system cascades the deletion to remove all associated `PropertyValues`.

### 2. Managing Dynamic Data (Property Values)
Once fields are defined, the system allows for the population and maintenance of actual data values.

*   **Assigning Values to Entities:** Users assign values to specific targets (entities) based on the defined fields.
    *   **Workflow:** The system supports `CreatePropertyValue` or `UpsertPropertyValue`. The "Upsert" workflow is a common pattern where the system automatically decides whether to insert a new record or update an existing one, reducing the need for manual checks.
*   **Batch Operations:** For high-volume data entry, users can process multiple values at once.
    *   **Workflow:** The system provides `CreatePropertyValues`, `UpdatePropertyValues`, and `UpsertPropertyValues` to handle collections of data in a single operation.

### 3. Data Discovery and Analytics
Users can query the system to retrieve metadata or perform counts for reporting purposes.

*   **Searching Metadata and Values:** Users can search for specific fields or values.
    *   **Constraint:** To ensure system performance, searches (via `SearchPropertyFields` or `SearchPropertyValues`) must include a `GroupID` to utilize database indexes efficiently.
*   **Auditing and Counting:** Users can retrieve counts of active or total fields.
    *   **Workflow:** The system distinguishes between "Active" fields and "All" fields (which include those marked as deleted). Users can call `CountActivePropertyFieldsForGroup` to see currently relevant metadata or `CountAllPropertyFieldsForGroup` for a full historical count.

## Business Process Flows

### Property Field Deletion Sequence
When a request is made to delete a property field, the following business logic is enforced:
1.  **Group Verification:** If a `groupID` is provided, the system verifies that the field actually belongs to that group.
2.  **Field Removal:** The field is removed from the `fieldStore`.
3.  **Cascading Value Deletion:** The system automatically triggers `DeletePropertyValuesForField` to ensure no orphaned data remains in the `valueStore`.

### Cache-Aside Group Retrieval
To optimize performance, the system follows a specific flow when a user requests a Property Group:
1.  **Cache Check:** The system looks for the group in the `groupCache`.
2.  **Database Fallback:** If not found in the cache, the system queries the database via `groupStore`.
3.  **Cache Population:** If found in the database, the group is added to the cache for future requests.

## Edge Cases and Error Handling

*   **Dependency Validation:** At initialization, the `PropertyService` validates that all required data stores (`PropertyGroupStore`, `PropertyFieldStore`, `PropertyValueStore`) are present. If any are missing, service creation fails with a descriptive error.
*   **Search Optimization Enforcement:** The system enforces the inclusion of `GroupID` in search options. This prevents inefficient full-table scans that could degrade system performance.
*   **Field/Group Mismatch:** During deletion, if a user attempts to delete a field using a `groupID` that does not own that field, the operation returns an error to prevent accidental or unauthorized data corruption.
*   **Empty Group Counts:** The counting logic is tested to handle scenarios where a group exists but contains zero fields, returning a count of `0` rather than an error.

## Common Usage Patterns

*   **Service Facade:** All interactions with properties are centralized through the `PropertyService`, which abstracts the complexity of coordinating between groups, fields, and values.
*   **Batch Processing:** The system consistently provides batch alternatives for single-record operations (e.g., `UpdatePropertyFields` vs `UpdatePropertyField`) to support efficient bulk data management.
*   **Soft vs. Hard Data States:** The counting logic (`CountActive` vs `CountAll`) indicates a pattern where the system may track deleted records for historical or auditing purposes.


---

## Summary

# Use Cases Documentation: Property Management Subsystem
