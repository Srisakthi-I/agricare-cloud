# Cryptographic SHA-256 File Integrity & Confidentiality

## 1. Objective (College Assessment Component 4)
College Assessment Component 4 demands **Confidentiality and Integrity** for file uploads. In AgriCare Cloud, this is satisfied through a dual-layer cryptographic design:

1. **Storage Confidentiality**: Uploaded crop imagery is placed in a private Cloudflare R2 bucket with zero public access. Files can only be retrieved by streaming through an authorized Worker endpoint verifying the user's role and report ownership.
2. **Byte Integrity**: Cryptographic **SHA-256 (FIPS 180-4)** digests are computed from the file's raw binary bytes at intake and recorded in Cloudflare D1.

---

## 2. Cryptographic Checksum Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Farmer
    participant Browser as React Frontend
    participant Worker as Cloudflare Worker API
    participant D1 as Cloudflare D1 DB
    participant R2 as Cloudflare R2 Storage
    actor Expert

    Farmer->>Browser: Selects Crop Photo (JPEG/PNG)
    Browser->>Browser: Client-Side SHA-256 Preview (Web Crypto)
    Farmer->>Worker: POST /api/uploads/:reportId (Multipart)
    Worker->>Worker: Validate MIME (image/*) & Size (<10MB)
    Worker->>Worker: Compute Server SHA-256 (crypto.subtle.digest)
    Worker->>R2: Put Object with unique key & customMetadata
    Worker->>D1: Insert report_attachments (sha256_checksum, key)
    Worker-->>Browser: 201 Created (Upload Verified)
    
    Note over Expert,Worker: Diagnosis & Verification Flow
    Expert->>Worker: GET /api/uploads/verify/:attachmentId
    Worker->>R2: Fetch Object ArrayBuffer
    Worker->>Worker: Recalculate SHA-256 from current R2 bytes
    Worker->>Worker: Compare: Recalculated === D1 Recorded
    Worker-->>Expert: Return isIntegrityIntact (True/False)
```

---

## 3. Academic Note on Checksums vs. Signatures
- **Integrity**: A SHA-256 checksum proves mathematically that not a single bit of the file has altered since the digest was recorded.
- **Limitation**: A checksum alone does not prove the creator's identity; provenance and identity assurance are provided by the application's authenticated JWT session and RBAC authorization tier.

