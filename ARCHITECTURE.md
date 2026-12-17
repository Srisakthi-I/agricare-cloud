# AgriCare Cloud Implementation Architecture & Plan

## 1. Project Overview & Architecture
**AgriCare Cloud** is a Cloudflare-native, zero-budget, enterprise-grade Agricultural Disease Reporting & Advisory Platform designed for MCA academic evaluation and real-world agricultural problem resolution (with demonstration default in Coimbatore, Tamil Nadu).

### Architecture Components:
- **Frontend (Cloudflare Pages)**: React 18 / Vite SPA with Tailwind CSS, Lucide icons, Recharts for analytics, responsive layout for Farmer, Expert, and Administrator personas.
- **Backend API (Cloudflare Workers)**: TypeScript / Hono framework. Fast, lightweight, Web Standards compliant, native support for Cloudflare bindings (`D1Database`, `R2Bucket`, environment secrets).
- **Database (Cloudflare D1)**: Serverless SQLite database with foreign keys, indexes, triggers, full relational schema for users, profiles, reference diseases/crops, reports, attachments, advisory records, status history, notifications, and audit logs.
- **Object Storage (Cloudflare R2)**: S3-compatible private bucket for crop photos and advisory attachments. Zero egress fees, private object storage with signed URL authorization and SHA-256 integrity verification.
- **Security & Integrity**: Web Crypto API native SHA-256 calculation for byte verification, JWT token auth, PBKDF2/WebCrypto password hashing, strict RBAC authorization.

## 2. Directory Structure
```
viz and cloud project/
├── backend/
│   ├── wrangler.toml              # D1 and R2 bindings, environment vars
│   ├── package.json
│   ├── tsconfig.json
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql
│   │   └── 0002_seed_demo_data.sql
│   ├── src/
│   │   ├── index.ts               # Worker entry point & routing
│   │   ├── types.ts               # D1, R2, JWT, and payload interfaces
│   │   ├── middleware/
│   │   │   ├── auth.ts            # JWT verification & RBAC check
│   │   │   └── cors.ts            # Production & dev CORS handling
│   │   ├── routes/
│   │   │   ├── auth.ts            # Register, Login, Me, Profile
│   │   │   ├── reports.ts         # Crop disease submission & management
│   │   │   ├── uploads.ts         # Secure R2 upload & SHA-256 verify
│   │   │   ├── advisories.ts      # Expert recommendations & review
│   │   │   ├── reference.ts       # Crop & disease reference catalogue
│   │   │   ├── notifications.ts   # In-app notifications
│   │   │   ├── admin.ts           # User management, audit logs, analytics
│   │   │   └── stats.ts           # Real-time metrics from D1 SQL
│   │   └── utils/
│   │       ├── crypto.ts          # Password hashing & SHA-256 checksums
│   │       └── audit.ts           # D1 audit log helper
│   └── tests/
│       └── api.test.ts
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── App.tsx
│       ├── main.tsx
│       ├── types/index.ts
│       ├── services/api.ts        # Dynamic API client with auth headers
│       ├── context/AuthContext.tsx # User session & role provider
│       ├── components/            # Reusable UI cards, tables, badges, navbar
│       └── pages/
│           ├── LandingPage.tsx
│           ├── LoginPage.tsx
│           ├── RegisterPage.tsx
│           ├── FarmerDashboard.tsx
│           ├── SubmitReportPage.tsx
│           ├── MyReportsPage.tsx
│           ├── ReportDetailPage.tsx
│           ├── ExpertDashboard.tsx
│           ├── ExpertReviewPage.tsx
│           ├── AdminDashboard.tsx
│           ├── AdminUsersPage.tsx
│           ├── CropDiseaseCataloguePage.tsx
│           ├── AuditLogsPage.tsx
│           └── ProfilePage.tsx
└── docs/                          # Comprehensive MCA Academic Submission
    ├── 01_PROJECT_REPORT.md
    ├── 02_SYSTEM_ARCHITECTURE.md
    ├── 03_ER_AND_DATABASE_SCHEMA.md
    ├── 04_SECURITY_SHA256_INTEGRITY.md
    ├── 05_CLOUDFLARE_DEPLOYMENT_GUIDE.md
    ├── 06_COLLEGE_ASSESSMENT_MAPPING.md
    └── 07_VIVA_QUESTIONS_AND_ANSWERS.md
```

