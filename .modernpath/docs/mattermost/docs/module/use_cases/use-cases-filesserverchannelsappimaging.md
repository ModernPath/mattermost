# Use Cases: server/channels/app/imaging

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/imaging`

---

# Use Cases Documentation: Imaging Module

This module provides core image processing, transformation, and metadata extraction services for the Channels Core subsystem. It focuses on normalizing user-uploaded images for consistent display across client applications.

## User Roles and Personas
**Not explicitly defined in code.** The module provides backend services that support general user interactions with image files within the Channels system.

## Key User Journeys and Workflows

### 1. Image Upload and Normalization
When a user uploads an image, the system processes it to ensure it is correctly oriented and in a compatible format for web display.

*   **Format Support:** The system decodes GIF, JPEG, PNG, BMP, TIFF, and WebP formats (`decode.go`).
*   **Orientation Correction:** The system detects EXIF orientation tags in JPEG, PNG, TIFF, and WebP files. If an image is rotated or flipped (e.g., a photo taken on a smartphone), the `MakeImageUpright` function applies the necessary transformations to ensure the image appears upright to the user (`orientation.go`).
*   **Security Filtering:** The system explicitly rejects PSD files to prevent security vulnerabilities, returning an "unknown format" error (`decode_test.go`).

### 2. UI Asset Generation (Thumbnails and Previews)
To optimize the user experience and reduce bandwidth, the system generates various sized representations of uploaded images.

*   **Preview Generation:** If an image's width exceeds a target threshold, the system generates a preview version while maintaining the original aspect ratio (`preview.go`).
*   **Thumbnail Creation:** The system creates small thumbnails that fit within specific bounding boxes (width/height) without distorting the image (`preview.go`).
*   **Mini Preview Generation:** The system generates very small JPEG "mini previews" with configurable quality for rapid UI loading (`preview.go`).
*   **Center Cropping:** For specific UI components requiring square or fixed-dimension images, the system can crop images from the center (`utils.go`).

### 3. SVG Metadata Extraction
For vector graphics (SVG), the system allows the application to understand the image's scale without fully rendering the file.

*   **Dimension Detection:** The system parses SVG XML data to extract `width`, `height`, or `viewBox` attributes. This allows the UI to reserve the correct amount of space for the image before it is rendered (`svg.go`).

### 4. High-Performance/Memory-Sensitive Processing
The system provides specialized workflows for handling large images or high volumes of concurrent requests.

*   **Concurrency Management:** Users' image processing requests are governed by a semaphore-based concurrency level. This prevents image operations from exhausting server CPU resources (`encode.go`, `decode.go`).
*   **Memory-Bounded Decoding:** For large images, the system utilizes a `DecodeMemBounded` workflow. This provides a "release" function that the calling process must invoke to explicitly signal that image memory can be reclaimed by the garbage collector (`decode.go`).

## Business Process Flows

### Image Transformation Logic
1.  **Transparency Handling:** When processing images that support transparency (like PNG), the system can fill transparent pixels with a specific background color to ensure visibility against different UI themes (`utils.go`).
2.  **Aspect Ratio Preservation:** During any resize operation (Fit, Fill, or Resize), the system calculates dimensions to ensure images are not stretched or squashed. If only one dimension is provided, the other is calculated automatically (`utils.go`).
3.  **Forward-Only Stream Processing:** The system supports extracting orientation from non-seekable data streams (like network pipes) using a "forward-seeker" that discards data to move forward without needing the entire file in memory (`orientation.go`).

## Feature Descriptions from User Perspective

| Feature | Description |
| :--- | :--- |
| **Automatic Rotation** | Photos uploaded from mobile devices are automatically rotated to the correct viewing angle based on EXIF data. |
| **Smart Resizing** | Images are scaled to fit UI containers (thumbnails/previews) while maintaining their original shape and quality. |
| **SVG Support** | Vector images are recognized, and their dimensions are extracted for proper layout alignment. |
| **Format Conversion** | Images can be converted to standard JPEG or PNG formats for consistent cross-platform viewing. |

## Edge Cases and Error Handling

*   **Invalid SVG Data:** If an SVG lacks a `viewBox` or explicit `width`/`height` attributes, the system returns an error as it cannot determine the image's scale (`svg.go`).
*   **Unsupported Formats:** Attempting to process unsupported formats (like PSD) results in a specific "unknown format" error to prevent processing of potentially malicious or incompatible files (`decode_test.go`).
*   **Resource Exhaustion:** If the concurrency limit is reached, subsequent image processing tasks must wait for a semaphore slot, ensuring the server remains responsive for other users (`encode.go`).
*   **Backward Seeking:** The system's stream reader (`fwSeeker`) explicitly prevents seeking backward; if a process attempts to move to an earlier part of the stream, it will fail (`orientation.go`).


---

## Summary

# Use Cases Documentation: Imaging Module
