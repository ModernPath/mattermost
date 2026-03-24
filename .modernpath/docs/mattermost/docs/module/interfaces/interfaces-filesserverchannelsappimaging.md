# Interfaces: server/channels/app/imaging

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/imaging`

---

This documentation describes the internal integration points, protocols, and service interfaces for the `server/channels/app/imaging` module. This module serves as the image processing engine for the Channels Core subsystem.

## Overview

The `imaging` module provides a set of internal APIs for decoding, transforming, and encoding image data. It acts as a middleware layer between raw file storage and the application's UI, handling format normalization, thumbnail generation, and metadata extraction. It communicates primarily through Go interfaces (`io.Reader`, `io.Writer`, `image.Image`) and manages resource constraints via internal concurrency primitives.

## Internal Service APIs

### Image Decoding Interface (`Decoder`)
Defined in `decode.go`, the `Decoder` manages the conversion of byte streams into Go `image.Image` objects with built-in concurrency control.

*   **`NewDecoder(options DecoderOptions) *Decoder`**: Initializes a decoder.
    *   **Configuration**: `DecoderOptions` requires a non-negative `ConcurrencyLevel`.
*   **`Decode(r io.Reader) (image.Image, string, error)`**: Decodes an image and returns the image object and format name.
*   **`DecodeMemBounded(r io.Reader) (image.Image, string, func(), error)`**: A memory-managed decoding variant. It returns a `release` function that the caller **must** invoke to nil out underlying pixel data, aiding the garbage collector.
*   **`DecodeConfig(r io.Reader) (image.Config, string, error)`**: Extracts image metadata (dimensions and format) without loading the full pixel buffer into memory.

### Image Encoding Interface (`Encoder`)
Defined in `encode.go`, the `Encoder` handles the serialization of image objects to specific binary formats.

*   **`NewEncoder(options EncoderOptions) *Encoder`**: Initializes an encoder with a validated `ConcurrencyLevel`.
*   **`EncodeJPEG(w io.Writer, img image.Image, quality int) error`**: Encodes to JPEG format with specified quality.
*   **`EncodePNG(w io.Writer, img image.Image) error`**: Encodes to PNG format using "best compression" settings.

### Transformation & Preview APIs
Defined in `preview.go` and `utils.go`, these functions provide high-level integration points for UI-ready image generation.

*   **`GeneratePreview(img image.Image, targetWidth int) image.Image`**: Resizes an image if it exceeds the target width, maintaining aspect ratio.
*   **`GenerateThumbnail(img image.Image, width, height int) image.Image`**: Scales an image to fit within a bounding box while preserving aspect ratio.
*   **`GenerateMiniPreviewImage(img image.Image, width, height, quality int) []byte`**: Generates a small, JPEG-encoded preview byte slice.
*   **`MakeImageUpright(img image.Image, orientation int) image.Image`**: Applies rotation/flipping transformations based on EXIF orientation values.

## Supported Protocols & Formats

The module integrates with various image encoding standards through the Go standard library and external drivers.

### Input Formats (Decoding)
The following formats are explicitly supported for decoding:
*   **Raster**: GIF, JPEG, PNG, BMP, TIFF, WebP.
*   **Vector**: SVG (Metadata extraction only).
*   **Explicitly Unsupported**: PSD (Rejected with "unknown format" error for security reasons).

### Output Formats (Encoding)
*   JPEG (Configurable quality).
*   PNG (Best compression).

### Metadata Protocols
*   **EXIF**: The module parses EXIF "Orientation" tags from JPEG, PNG, TIFF, and WebP files using the `GetImageOrientation` function.
*   **SVG XML**: The `ParseSVG` function implements a streaming XML parser to extract `viewBox`, `width`, and `height` attributes from SVG data.

## Resource & Integration Constraints

### Concurrency Control
Both `Encoder` and `Decoder` implement a **Resource Pool Pattern** using semaphores. 
*   **Mechanism**: A channel-based semaphore limits the number of simultaneous encoding/decoding operations.
*   **Constraint**: `ConcurrencyLevel` must be a non-negative integer. If set to 0, the operations are unbounded (depending on implementation details).

### Memory Management
*   **RAII-like Pattern**: The `DecodeMemBounded` interface enforces a workflow where the caller is responsible for resource release via a returned callback.
*   **Forward-only Seeking**: The `fwSeeker` struct (in `orientation.go`) adapts `io.Reader` to an `io.Seeker` interface for metadata parsing, but it **only supports forward seeking** by discarding data. Backward seeks return an error.

### Error Handling
The module uses standard Go error wrapping. Specific business rules include:
*   **SVG Validation**: `ParseSVG` fails if neither `viewBox` nor both `width` and `height` are present as valid integers.
*   **Orientation Default**: If EXIF data is missing or unreadable, `GetImageOrientation` defaults to `1` (Upright).

## External Service Integrations
The module integrates with the following external libraries for core processing:
*   `github.com/anthonynsimon/bild`: Used for Lanczos resampling and image transformations (Rotate, Flip).
*   `github.com/bep/imagemeta`: Used for EXIF metadata extraction.
*   `golang.org/x/image`: Used for BMP, TIFF, and WebP format support.


---

## Summary

This documentation describes the internal integration points, protocols, and service interfaces for the `server/channels/app/imaging` module. This module serves as the image processing engine for the Channels Core subsystem.
