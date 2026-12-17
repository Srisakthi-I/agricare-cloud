# Cloudflare D1 Database Schema & Entity-Relationship Architecture

## 1. Entity-Relationship Model (Mermaid Diagram)

```mermaid
erDiagram
    users ||--o| farmer_profiles : has
    users ||--o| expert_profiles : has
    users ||--o{ disease_reports : submits
    users ||--o{ advisory_records : creates
    users ||--o{ report_status_history : triggers
    users ||--o{ notifications : receives
    crop_categories ||--o{ disease_reference : classifies
    disease_reports ||--o{ report_attachments : contains
    disease_reports ||--o{ advisory_records : receives
    disease_reports ||--o{ report_status_history : tracks

    users {
        text id PK
        text name
        text email UK
        text password_hash
        text role
        text phone
        integer is_active
        datetime created_at
    }

    farmer_profiles {
        text user_id PK, FK
        text village
        text taluk
        text district
        text state
        real farm_size_acres
        text primary_crop
    }

    expert_profiles {
        text user_id PK, FK
        text specialization
        text institution
        text qualification
        integer years_experience
    }

    disease_reports {
        text id PK
        text reference_no UK
        text farmer_id FK
        text assigned_expert_id FK
        text crop_name
        text crop_variety
        text village
        text district
        text severity
        text date_first_observed
        text status
    }

    report_attachments {
        text id PK
        text report_id FK
        text uploader_id FK
        text file_name
        integer file_size_bytes
        text mime_type
        text r2_object_key UK
        text sha256_checksum
        integer integrity_verified
    }

    advisory_records {
        text id PK
        text report_id FK
        text expert_id FK
        text probable_disease_pest
        text assessment_notes
        text recommended_practices
        text preventive_measures
        text safety_precautions
    }
```

---

## 2. Table Catalog
1. **users**: Central identity table supporting roles `farmer`, `expert`, and `admin`.
2. **farmer_profiles**: Agrarian location metadata across Coimbatore district.
3. **expert_profiles**: University credentials, specialization, and institution (TNAU).
4. **crop_categories**: High-level agricultural classifications (Paddy, Banana, Coconut, Tomato, Maize).
5. **disease_reference**: Standard reference taxonomy with biological and chemical remedies.
6. **disease_reports**: Core problem tracking records with GPS coordinates and severity.
7. **report_attachments**: R2 storage keys and recorded cryptographic SHA-256 hashes.
8. **advisory_records**: Clinical assessments and dosage instructions formulated by experts.
9. **report_status_history**: Immutable chronological status audit entries.
10. **notifications**: Real-time user alert queues.
11. **audit_logs**: Platform governance and administrative access trails.

