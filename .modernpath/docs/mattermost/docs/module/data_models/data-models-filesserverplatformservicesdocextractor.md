# Data Models: server/platform/services/docextractor

**Tier:** module
**Angle:** data_models
**Target:** `server/platform/services/docextractor`

---

# Data Models Documentation: docextractor

This document details the data structures, schemas, and validation rules for the `docextractor` module, which provides text extraction services for various file formats.

## Overview

The `docextractor` module is built around a pluggable architecture for document text extraction. It does not interact directly with a database or define persistence schemas. Instead, it defines data structures for configuration, interfaces for extraction strategies, and internal mappings for file-type handling.

## Core Data Structures

### ExtractSettings
Defined in `docextractor.go`, this structure contains the configuration parameters for the extraction process.

| Field | Type | Description |
| :--- | :--- | :--- |
| `ArchiveRecursion` | `bool` | Enables or disables recursive extraction of files within archives. |
| `MaxFileSize` | `int64` | The maximum allowed size for a file or an entry within an archive to be processed. |
| `MMPreviewURL` | `string` | The endpoint URL for the external Mattermost Preview microservice. |
| `MMPreviewSecret` | `string` | An optional authentication secret for the MMPreview service. |

### Extractor (Interface)
Defined in `interface.go`, this interface establishes the contract for all extraction implementations.

| Method | Returns | Description |
| :--- | :--- | :--- |
| `Name()` | `string` | Returns the unique identifier of the extractor. |
| `Match(filename string)` | `bool` | Determines if the extractor supports the given filename/extension. |
| `Extract(filename string, r io.ReadSeeker, maxFileSize int64)` | `(string, error)` | Performs the text extraction from the provided data stream. |

## Entity Implementations

The following structures implement the `Extractor` interface and maintain specific internal states or configurations:

### combineExtractor
A composite structure used to orchestrate multiple extractors.
- **Fields**:
    - `log`: A logger instance (`mlog.Logger`).
    - `extractors`: A slice of objects implementing the `Extractor` interface.

### archiveExtractor
Handles compressed file formats (e.g., ZIP, TAR, RAR).
- **Fields**:
    - `subExtractor`: A reference to another `Extractor` used to process files found inside the archive.

### mmPreviewExtractor
Delegates extraction of office documents to an external service.
- **Fields**:
    - `url`: The MMPreview service URL.
    - `secret`: Authentication token.
    - `pdfExtractor`: A reference to a `pdfExtractor` to process the PDF returned by the service.

### documentExtractor
Uses the `docconv` library for office formats.
- **Data Mapping**: Uses `doconvConverterByExtensions`, a `map[string]func` that associates extensions (`doc`, `docx`, `pptx`, `odt`, `html`, `rtf`, `pdf`) with specific conversion functions.

### pdfExtractor
A specialized extractor for PDF files. It is an empty struct used to implement the strategy.

### plainExtractor
A fallback extractor for plain text files. It is an empty struct used to implement the strategy.

## Relationships

The module utilizes a Composite and Strategy pattern. Relationships are defined by object composition rather than database foreign keys.

```mermaid
classDiagram
    class Extractor {
        <<interface>>
        +Name() string
        +Match(string) bool
        +Extract(string, io.ReadSeeker, int64) (string, error)
    }

    class combineExtractor {
        -extractors []Extractor
    }

    class archiveExtractor {
        -subExtractor Extractor
    }

    class mmPreviewExtractor {
        -pdfExtractor pdfExtractor
    }

    combineExtractor ..|> Extractor
    archiveExtractor ..|> Extractor
    mmPreviewExtractor ..|> Extractor
    pdfExtractor ..|> Extractor
    plainExtractor ..|> Extractor
    documentExtractor ..|> Extractor

    combineExtractor o-- Extractor : aggregates
    archiveExtractor o-- Extractor : uses for recursion
    mmPreviewExtractor --> pdfExtractor : delegates PDF parsing
```

## Data Validation Rules

The module enforces several validation rules during the extraction process:

### File Type Validation
- **mmpreviewSupportedExtensions**: A map defining support for `ppt`, `odp`, `xls`, `xlsx`, and `ods`.
- **doconvConverterByExtensions**: A map defining support for `doc`, `docx`, `pptx`, `odt`, `html`, `rtf`, and `pdf`.
- **pdfExtractor**: Specifically matches the `.pdf` extension.
- **plainExtractor**: Acts as a catch-all (returns `true` for all matches) but performs content validation.

### Content Validation
- **Plain Text Validation**: In `plainExtractor.Extract`, the first 1024 bytes are checked. The content must consist of valid UTF-8 graphic characters or whitespace. If invalid UTF-8 runes are encountered, extraction returns an empty string.
- **PDF Integrity**: The `pdfExtractor` and `documentExtractor` return errors if the file stream is empty or does not conform to the expected format specification.

### Constraints
- **MaxFileSize**: Enforced during extraction to prevent memory exhaustion (e.g., from "zip bombs"). In `archiveExtractor`, decompressed entries are limited to this value.
- **Archive Sanitization**: Filenames within archives are sanitized by replacing hyphens (`-`), dots (`.`), and commas (`,`) with spaces before text is concatenated.

## Caching and Persistence
Not determined from available code. The provided files focus on in-memory processing and external service communication; no database migrations, table definitions, or caching logic were present in the analyzed data.


---

## Summary

# Data Models Documentation: docextractor
