# Data Models: server/channels/app/imaging

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/imaging`

---

# Data Models Documentation: `server/channels/app/imaging`

This document details the data structures, entities, and validation rules within the `imaging` module. This module primarily handles in-memory image representation, metadata extraction, and configuration for encoding/decoding operations.

## Overview

The `imaging` module does not interact with a persistent database schema directly. Instead, it defines data structures for managing image processing tasks, such as concurrency-limited encoding/decoding and metadata extraction (EXIF and SVG). It relies heavily on the Go standard `image` library interfaces and external transformation libraries.

## Entity Definitions

### Configuration & Metadata Structures

#### `EncoderOptions`
Defined in `encode.go`, this structure configures the behavior of the image encoder.
| Field | Type | Description |
| :--- | :--- | :--- |
| `ConcurrencyLevel` | `int` | Determines the number of simultaneous encoding operations allowed via a semaphore. |

#### `DecoderOptions`
Defined in `decode.go`, this structure configures the behavior of the image decoder.
| Field | Type | Description |
| :--- | :--- | :--- |
| `ConcurrencyLevel` | `int` | Determines the number of simultaneous decoding operations allowed via a semaphore. |

#### `SVGInfo`
Defined in `svg.go`, this structure holds metadata extracted from SVG XML data.
| Field | Type | Description |
| :--- | :--- | :--- |
| `Width` | `int` | The width of the SVG image in pixels. |
| `Height` | `int` | The height of the SVG image in pixels. |

### Internal State Structures

#### `fwSeeker`
Defined in `orientation.go`, this is a utility structure used to adapt non-seekable readers for EXIF parsing.
| Field | Type | Description |
| :--- | :--- | :--- |
| `reader` | `io.Reader` | The underlying data stream. |
| `position` | `int64` | The current byte offset in the stream. |

#### `Encoder` / `Decoder`
These structures manage the state of processing operations.
*   **`Encoder`**: Contains a semaphore channel based on `EncoderOptions`.
*   **`Decoder`**: Contains a semaphore channel based on `DecoderOptions`.

## Relationships

The relationships in this module are primarily functional associations between configuration structures and their respective processors.

```mermaid
erDiagram
    EncoderOptions ||--o{ Encoder : "configures"
    DecoderOptions ||--o{ Decoder : "configures"
    SVGInfo }|--|| SVG_Data : "describes"
    Encoder ||--o{ Image_Data : "processes"
    Decoder ||--o{ Image_Data : "processes"
```

*Note: `Image_Data` and `SVG_Data` refer to the byte streams/objects processed by the module, not specific database entities.*

## Data Validation Rules

### Configuration Validation
The following rules are enforced during the initialization of encoders and decoders:

| Location | Entity | Rule | Type |
| :--- | :--- | :--- | :--- |
| `EncoderOptions.validate` | `EncoderOptions` | `ConcurrencyLevel` must be a non-negative integer. | Validation |
| `DecoderOptions.validate` | `DecoderOptions` | `ConcurrencyLevel` must be a non-negative integer. | Validation |

### Format & Content Constraints
*   **Supported Formats:** The decoder explicitly supports `GIF`, `JPEG`, `PNG`, `BMP`, `TIFF`, and `WebP`.
*   **PSD Restriction:** PSD format is explicitly unsupported and must return an "unknown format" error (verified in `decode_test.go`).
*   **SVG Dimensions:** `ParseSVG` requires either a valid `viewBox` attribute or both `width` and `height` attributes to successfully determine dimensions.
*   **EXIF Orientation:** Only `JPEG`, `PNG`, `TIFF`, and `WebP` formats are supported for EXIF orientation detection.

## Data Types and Constraints

### Image Orientation Constants
The module utilizes standard EXIF orientation integer values (1-8) within `orientation.go` to determine transformation strategies (e.g., `MakeImageUpright`).

### Memory Management (RAII Pattern)
The `Decoder.DecodeMemBounded` method returns a `release` function (`func()`). This function is responsible for nil-ing out the `Pix` slice of standard image types (like `image.RGBA`) to assist the Garbage Collector in reclaiming memory.

## Performance & Concurrency Structures

### Resource Pooling
Both the `Encoder` and `Decoder` implement a **Resource Pool Pattern** using a semaphore (buffered channel of `struct{}`). 
*   The size of the buffer is determined by the `ConcurrencyLevel` in the respective options.
*   Operations block until a slot is available in the channel, ensuring system resources are not exhausted by concurrent image processing.

### Type Optimization
In `utils.go`, the module defines an internal interface `rawImg` to perform type assertions on image objects. This allows the system to manipulate pixel data directly for `NRGBA` and `RGBA` formats, avoiding the overhead of the generic `Set()` method where possible.

## Persistence and Caching
*   **Persistence:** Not determined from available code. The module operates on `io.Reader` and `io.Writer` streams.
*   **Caching:** Not determined from available code. No caching logic or structures are present in the analyzed files.


---

## Summary

# Data Models Documentation: `server/channels/app/imaging`
