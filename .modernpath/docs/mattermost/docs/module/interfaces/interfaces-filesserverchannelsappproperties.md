# Interfaces: server/channels/app/properties

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/properties`

---

# Interfaces Documentation: Channels Core Properties Module

This module provides the internal service layer for managing dynamic metadata through property groups, fields, and values. It acts as a facade over various data stores, providing a unified programmatic interface for other server components.

## Internal Service Interface

The primary integration point for this module is the `PropertyService`. It is initialized via a configuration struct that requires specific store implementations.

### Service Initialization

The service uses dependency injection to interact with the persistence layer.

**Configuration Structure (`ServiceConfig`):**
*   `PropertyGroupStore`: Interface for property group persistence.
*   `PropertyFieldStore`: Interface for property field persistence.
*   `PropertyValueStore`: Interface for property value persistence.

**Constructor:**
*   `New(config ServiceConfig) (*PropertyService, error)`: Validates that all three store dependencies are provided before returning a service instance.

---

## Property Group Interface

Property groups categorize metadata. The service utilizes a cache-aside pattern to optimize lookups.

### Methods

| Method | Purpose | Side Effects |
| :--- | :--- | :--- |
| `RegisterBuiltinGroups(groups []*model.PropertyGroup) error` | Registers multiple groups at startup and populates the cache. | Database, In-memory Cache |
| `RegisterPropertyGroup(group *model.PropertyGroup) (*model.PropertyGroup, error)` | Registers a single group and caches it. | Database, In-memory Cache |
| `Group(name string) (*model.PropertyGroup, error)` | Retrieves a group by name from cache, falling back to the database. | Database (on miss), Cache Update |
| `GetPropertyGroup(name string) (*model.PropertyGroup, error)` | Performs a direct database lookup for a group. | Database |

---

## Property Field Interface

Property fields define the schema for metadata associated with groups and targets.

### Methods

| Method | Purpose | Returns |
| :--- | :--- | :--- |
| `CreatePropertyField(field *model.PropertyField)` | Creates a new field definition. | `(*model.PropertyField, error)` |
| `GetPropertyField(groupID, fieldID string)` | Retrieves a field by ID within a group. | `(*model.PropertyField, error)` |
| `GetPropertyFields(groupID string, ids []string)` | Retrieves multiple fields for a group. | `([]*model.PropertyField, error)` |
| `GetPropertyFieldByName(groupID, targetID, name string)` | Retrieves a field by its unique name within a target context. | `(*model.PropertyField, error)` |
| `UpdatePropertyField(field *model.PropertyField)` | Updates a single field definition. | `(*model.PropertyField, error)` |
| `UpdatePropertyFields(fields []*model.PropertyField)` | Performs a batch update of field definitions. | `([]*model.PropertyField, error)` |
| `DeletePropertyField(groupID, fieldID string)` | Deletes a field and all its associated values. | `error` |

### Search and Analytics
*   `SearchPropertyFields(options model.PropertyFieldSearchOptions)`: Searches fields based on criteria. **Constraint:** The `GroupID` must be included in options to ensure database index usage.
*   `CountActivePropertyFieldsForGroup(groupID string)`: Counts non-deleted fields in a group.
*   `CountAllPropertyFieldsForGroup(groupID string)`: Counts all fields (including deleted) in a group.
*   `CountActivePropertyFieldsForTarget(groupID, targetType, targetID string)`: Counts active fields for a specific target.

---

## Property Value Interface

Property values represent the actual data assigned to fields for specific targets.

### Methods

| Method | Purpose | Returns |
| :--- | :--- | :--- |
| `CreatePropertyValue(val *model.PropertyValue)` | Persists a single property value. | `(*model.PropertyValue, error)` |
| `CreatePropertyValues(vals []*model.PropertyValue)` | Batch creation of values. | `([]*model.PropertyValue, error)` |
| `GetPropertyValue(groupID, id string)` | Retrieves a value by ID. | `(*model.PropertyValue, error)` |
| `GetPropertyValues(groupID string, ids []string)` | Retrieves multiple values. | `([]*model.PropertyValue, error)` |
| `UpdatePropertyValue(val *model.PropertyValue)` | Updates a single value (delegates to batch update). | `(*model.PropertyValue, error)` |
| `UpsertPropertyValue(val *model.PropertyValue)` | Inserts or updates a value. | `(*model.PropertyValue, error)` |
| `DeletePropertyValue(groupID, id string)` | Deletes a specific value. | `error` |
| `DeletePropertyValuesForTarget(...)` | Deletes all values for a specific target type/ID. | `error` |
| `DeletePropertyValuesForField(groupID, fieldID string)` | Deletes all values associated with a field. | `error` |

### Search
*   `SearchPropertyValues(options model.PropertyValueSearchOptions)`: Searches values based on criteria. **Constraint:** The `GroupID` must be included in options to ensure efficient database index usage.

---

## Integration Protocols & Constraints

### Error Handling
The module follows standard Go error propagation patterns:
*   Errors from the underlying stores are propagated to the caller.
*   The `DeletePropertyField` method performs internal validation, returning a wrapped error if a field does not belong to the specified group.
*   Service initialization fails with descriptive errors if required dependencies are missing.

### Data Models
Communication with the service uses internal Mattermost model structures:
*   `model.PropertyGroup`
*   `model.PropertyField`
*   `model.PropertyValue`
*   `model.PropertyFieldSearchOptions`
*   `model.PropertyValueSearchOptions`

### Concurrency
The `PropertyService` maintains a thread-safe `sync.Map` (`groupCache`) for in-memory caching of property groups, allowing safe concurrent access for group lookups.

### External Service Integrations
Not determined from available code. This module appears to be an internal server component with no direct external HTTP or RPC integrations defined in the provided files.

### Authentication and Authorization
Not determined from available code. Authorization logic is not present in this service layer and is likely handled by the calling component or a higher-level application layer.


---

## Summary

# Interfaces Documentation: Channels Core Properties Module
