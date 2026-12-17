-- Cloudflare D1 Relational Schema for AgriCare Cloud
-- SQLite-compatible with Foreign Keys, Cascades, and Indexes

PRAGMA foreign_keys = ON;

-- 1. Users table (Farmers, Agricultural Experts, Admins)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('farmer', 'expert', 'admin')),
    phone TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Farmer Profiles
CREATE TABLE IF NOT EXISTS farmer_profiles (
    user_id TEXT PRIMARY KEY,
    village TEXT NOT NULL,
    taluk TEXT,
    district TEXT NOT NULL DEFAULT 'Coimbatore',
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    farm_size_acres REAL,
    primary_crop TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Expert Profiles
CREATE TABLE IF NOT EXISTS expert_profiles (
    user_id TEXT PRIMARY KEY,
    specialization TEXT NOT NULL,
    institution TEXT NOT NULL,
    qualification TEXT,
    years_experience INTEGER DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Crop Categories & Diseases Reference (For Searchable Catalogue & Reference)
CREATE TABLE IF NOT EXISTS crop_categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT
);

CREATE TABLE IF NOT EXISTS disease_reference (
    id TEXT PRIMARY KEY,
    crop_category_id TEXT NOT NULL,
    common_name TEXT NOT NULL,
    scientific_name TEXT,
    symptoms TEXT NOT NULL,
    organic_treatment TEXT,
    chemical_treatment TEXT,
    preventive_measures TEXT,
    severity_level TEXT CHECK(severity_level IN ('Low', 'Medium', 'High', 'Critical')),
    FOREIGN KEY(crop_category_id) REFERENCES crop_categories(id) ON DELETE CASCADE
);

-- 5. Disease Reports (Core Reporting Entity)
CREATE TABLE IF NOT EXISTS disease_reports (
    id TEXT PRIMARY KEY,
    reference_no TEXT UNIQUE NOT NULL,
    farmer_id TEXT NOT NULL,
    assigned_expert_id TEXT,
    crop_name TEXT NOT NULL,
    crop_variety TEXT,
    village TEXT NOT NULL,
    district TEXT NOT NULL DEFAULT 'Coimbatore',
    state TEXT NOT NULL DEFAULT 'Tamil Nadu',
    gps_coordinates TEXT,
    symptoms_observed TEXT NOT NULL,
    affected_area_acres REAL,
    severity TEXT NOT NULL CHECK(severity IN ('Low', 'Medium', 'High', 'Critical')),
    date_first_observed TEXT NOT NULL,
    weather_conditions TEXT,
    irrigation_type TEXT,
    fertilizer_used TEXT,
    additional_comments TEXT,
    status TEXT NOT NULL DEFAULT 'Submitted' CHECK(status IN ('Submitted', 'Under Review', 'Additional Information Required', 'Advisory Provided', 'Resolved', 'Rejected')),
    rejection_reason TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY(assigned_expert_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Report Attachments (Private R2 Object Metadata & SHA-256 Checksums)
CREATE TABLE IF NOT EXISTS report_attachments (
    id TEXT PRIMARY KEY,
    report_id TEXT NOT NULL,
    uploader_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    r2_object_key TEXT NOT NULL UNIQUE,
    sha256_checksum TEXT NOT NULL,
    integrity_verified INTEGER NOT NULL DEFAULT 1,
    last_verified_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(report_id) REFERENCES disease_reports(id) ON DELETE CASCADE,
    FOREIGN KEY(uploader_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 7. Advisory Records (Created by Agricultural Experts)
CREATE TABLE IF NOT EXISTS advisory_records (
    id TEXT PRIMARY KEY,
    report_id TEXT NOT NULL,
    expert_id TEXT NOT NULL,
    probable_disease_pest TEXT NOT NULL,
    observed_symptoms TEXT NOT NULL,
    assessment_notes TEXT NOT NULL,
    recommended_practices TEXT NOT NULL,
    preventive_measures TEXT NOT NULL,
    safety_precautions TEXT NOT NULL,
    follow_up_date TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(report_id) REFERENCES disease_reports(id) ON DELETE CASCADE,
    FOREIGN KEY(expert_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 8. Report Status History (Immutable Status Audit Timeline)
CREATE TABLE IF NOT EXISTS report_status_history (
    id TEXT PRIMARY KEY,
    report_id TEXT NOT NULL,
    changed_by_user_id TEXT NOT NULL,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    remarks TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(report_id) REFERENCES disease_reports(id) ON DELETE CASCADE,
    FOREIGN KEY(changed_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 9. In-App Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link_url TEXT,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. Audit Logs (System Activity & Compliance)
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    actor_id TEXT,
    actor_email TEXT,
    actor_role TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for optimal lookup performance
CREATE INDEX IF NOT EXISTS idx_reports_farmer ON disease_reports(farmer_id);
CREATE INDEX IF NOT EXISTS idx_reports_expert ON disease_reports(assigned_expert_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON disease_reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_district ON disease_reports(district);
CREATE INDEX IF NOT EXISTS idx_attachments_report ON report_attachments(report_id);
CREATE INDEX IF NOT EXISTS idx_advisories_report ON advisory_records(report_id);
CREATE INDEX IF NOT EXISTS idx_status_history_report ON report_status_history(report_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);

