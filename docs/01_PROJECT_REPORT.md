# MCA Academic Project Report: AgriCare Cloud

## Title of the Project
**AgriCare Cloud – Cloudflare-Based Agricultural Disease Reporting & Advisory Platform**

## Academic Domain
Cloud Computing, Serverless Architectures, Cryptographic Integrity, and Applied AgTech.

---

## 1. Abstract
Crop diseases pose severe threats to smallholder agricultural yields, food security, and rural income stability in India. In agrarian districts such as **Coimbatore, Tamil Nadu**, farmers frequently encounter crop afflictions in horticultural and plantation staples including Banana (*Grand Naine*), Coconut (*Tall x Dwarf*), Paddy, and Tomato. Conventional diagnosis relies upon in-person visits by agricultural extension officers, resulting in delayed treatments, misuse of broad-spectrum chemical fungicides, and crop degradation. 

**AgriCare Cloud** is a zero-budget, serverless cloud platform engineered on the **Cloudflare Ecosystem (Pages, Workers, D1, and R2)**. It establishes an asynchronous pipeline enabling farmers to log crop symptoms, attach high-resolution photographic evidence stored in private object storage, and receive scientifically validated prescriptions from certified pathologists (Tamil Nadu Agricultural University - TNAU). The platform implements **FIPS 180-4 SHA-256 cryptographic checksums** computed directly from raw image bytes via the Web Crypto API, guaranteeing end-to-end evidence confidentiality and tamper detection.

---

## 2. Problem Statement
1. **Physical Accessibility Gap**: Farmers located in rural taluks (e.g., Thondamuthur, Pollachi, Perur) lack immediate access to certified plant pathologists.
2. **Delayed Intervention**: Fungoid and viral pathogens (e.g., Sigatoka leaf spot, Ganoderma basal stem rot) spread exponentially without prompt intervention.
3. **Data Integrity & Evidence Tampering in Cloud Storage**: Conventional uploads rely solely on client-provided filenames or non-cryptographic ETags without validating byte consistency.
4. **Cloud Cost Prohibitions**: Deploying dedicated virtual machines (AWS EC2) and relational database instances (AWS RDS) incurs substantial monthly expenses unsuitable for academic demonstrations or zero-budget non-profit community services.

---

## 3. Proposed System & Novelty
AgriCare Cloud solves these problems through an edge-native, zero-cost cloud architecture:
- **Cloudflare Pages**: Global Edge-cached Single Page Application (React 18 + Tailwind CSS).
- **Cloudflare Workers (V8 Edge Compute)**: Serverless TypeScript REST backend running in isolate environments with near-zero cold starts (<5ms).
- **Cloudflare D1 (Serverless Relational SQL)**: SQLite database engine at the edge with full ACID guarantees, foreign keys, and audit logging.
- **Cloudflare R2 Storage**: S3-compatible, zero-egress fee private object storage.
- **Cryptographic SHA-256 Byte Verification**: Verification of every uploaded photograph upon intake and retrieval to guarantee tamper evidence.
- **Three-Tier Role Based Access Control (RBAC)**: Segregated interfaces and authorization for Farmers, Agricultural Experts, and Platform Administrators.

---

## 4. Demonstration Region: Coimbatore, Tamil Nadu
- **Districts & Blocks**: Coimbatore (Thondamuthur, Pollachi, Alandurai, Perur, Kinathukadavu).
- **Focal Crops**:
  - Banana: *Musa acuminata* (Sigatoka leaf spot, Panama Fusarium wilt)
  - Coconut: *Cocos nucifera* (Ganoderma stem bleeding, Rhinoceros beetle)
  - Paddy: *Oryza sativa* (Bacterial leaf blight - Xanthomonas)
  - Tomato: *Solanum lycopersicum* (Early blight - Alternaria solani)
- **Institutional Context**: Tamil Nadu Agricultural University (TNAU) Coimbatore.

---

## 5. Technology Stack Summary
| Tier | Technology | Function |
|---|---|---|
| Frontend PaaS | Cloudflare Pages (React 18, Vite, Tailwind CSS) | Responsive user interface & client routing |
| API Engine | Cloudflare Workers (TypeScript, Hono framework) | Serverless edge REST API & RBAC middleware |
| Database | Cloudflare D1 (Serverless SQLite) | Relational persistence, status history, audit logs |
| Object Storage | Cloudflare R2 (S3-API Compatible) | Zero-egress private crop photograph storage |
| Security | Web Crypto API (SHA-256, HMAC HS256 JWT) | Password hashing, token validation, image integrity |
| Data Viz | Recharts | Live database-driven agricultural telemetry |

