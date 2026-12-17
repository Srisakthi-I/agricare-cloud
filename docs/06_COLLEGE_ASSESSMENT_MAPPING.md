# College Assessment Alignment: AgriCare Cloud

This document formally maps **AgriCare Cloud** to the five 8-mark academic evaluation components of the Master of Computer Applications (MCA) cloud computing curriculum.

---

### Component 1: Application Development and Deployment using Public PaaS (8 Marks)
- **Implemented Architecture**: 
  - Frontend deployed on **Cloudflare Pages** with automated HTTPS, globally distributed edge caching, and single-page application routing.
  - Backend deployed on **Cloudflare Workers**, a serverless PaaS runtime built on Google V8 isolates.
- **Evidence**:
  - `frontend/vite.config.ts`, `frontend/dist/` production assets.
  - Live HTTPS endpoint with dynamic REST API routing under `/api`.

---

### Component 2: Amazon EC2 — Instance Creation & Access (8 Marks)
- **Academic Architecture Note & Budget-Friendly Rationale**:
  - The project intentionally employs **Cloudflare Workers serverless edge computing** rather than a paid Amazon EC2 Linux virtual machine.
  - *Academic Tradeoff Analysis*:
    - **Amazon EC2**: Requires managing an OS kernel, provisioning security groups, installing Node.js/Java runtimes, paying for idle CPU cycles, and managing monthly billing.
    - **Cloudflare Workers (Chosen)**: Zero baseline cost, zero maintenance, instant horizontal scalability across 300+ edge data centers worldwide, and sub-10ms response latency for Tamil Nadu farmers.
  - *Faculty Notice*: If the evaluator strictly mandates an Amazon EC2 instance creation demonstration, this component can be demonstrated by launching a free-tier Amazon Linux `t2.micro` or `t3.micro` instance running the provided Dockerized build.

---

### Component 3: Amazon S3 — Bucket Creation and Management (8 Marks)
- **Academic Architecture Note**:
  - The project leverages **Cloudflare R2 Storage**, which is 100% S3-API compatible, in place of Amazon S3.
  - *Comparison*:
    - **Cloudflare R2**: Private S3-compliant object store with \$0 data egress charges and a 10 GB free monthly tier.
    - **Amazon S3**: High egress charges (\$0.09 per GB) which quickly exceed student budgets during high-resolution agricultural photo streaming.
  - R2 buckets support standard S3 SDKs (`@aws-sdk/client-s3`), presigned URLs, and multipart uploads.

---

### Component 4: Secure File Upload — Confidentiality and Integrity (8 Marks)
- **Implementation**:
  - **Confidentiality**: All uploaded crop photographs are stored in a private Cloudflare R2 bucket with zero public read access. Downloads require JWT authentication and ownership authorization.
  - **Integrity**: Calculated using **FIPS 180-4 SHA-256** directly from raw binary bytes using the browser and Workers Web Crypto API. Checksums are stored in Cloudflare D1 and recalculated on demand to verify zero byte tampering.
- **Evidence**:
  - `backend/src/routes/uploads.ts`
  - Recalculate SHA-256 button on report detail page.

---

### Component 5: Project Documentation, Presentation, and Viva (8 Marks)
- **Deliverables**:
  - System architecture diagrams, ER diagrams, D1 database schema, step-by-step Cloudflare deployment guide, and comprehensive viva Q&A suite in `docs/`.

