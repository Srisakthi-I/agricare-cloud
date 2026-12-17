# Master Viva Voce Questions & Answers: AgriCare Cloud

This guide prepares the student for internal and external viva voce evaluations covering Serverless Architecture, PaaS, Relational Databases at the Edge, Cryptography, and Object Storage.

---

### Q1: What is the primary architectural advantage of using Cloudflare Workers over a traditional Amazon EC2 instance?
**Answer**:
A traditional Amazon EC2 instance is an Infrastructure-as-a-Service (IaaS) virtual machine. It requires OS provisioning, continuous patching, security group firewall management, and charges per hour regardless of incoming traffic. In contrast, **Cloudflare Workers** is a serverless edge Platform-as-a-Service (PaaS) based on Google V8 isolates. It executes code within 5 milliseconds at over 300 edge data centers globally, scales automatically from zero to thousands of requests, and incurs zero idle compute costs, making it ideal for budget-constrained and high-performance agricultural deployments.

---

### Q2: How does Cloudflare D1 differ from conventional client-server relational databases like MySQL or PostgreSQL?
**Answer**:
Cloudflare D1 is a serverless, distributed relational SQL database engine based on SQLite. Unlike traditional client-server databases that require persistent TCP socket pools and dedicated database servers (such as AWS RDS), D1 runs queries co-located with the Workers edge runtime. This eliminates round-trip database connection overhead while maintaining full ACID compliance, foreign-key relationships, and standard SQL syntax.

---

### Q3: Why is Cloudflare R2 used instead of Amazon S3, and what does "S3-compatible" mean?
**Answer**:
Cloudflare R2 implements the standard Amazon S3 REST API protocol (supporting S3 SDKs, PutObject, GetObject, and presigned URLs), meaning any application or tool written for AWS S3 can interact with R2 without rewriting data pipelines. Crucially, Cloudflare R2 charges **zero data egress fees**, whereas Amazon S3 charges \$0.09 per gigabyte of transferred data. In an agricultural platform with high-resolution crop photography, R2 eliminates catastrophic bandwidth costs for rural farmers and research institutions.

---

### Q4: How is file integrity guaranteed in AgriCare Cloud, and how is it verified?
**Answer**:
AgriCare Cloud implements **FIPS 180-4 cryptographic SHA-256 checksums**:
1. When a farmer uploads an image, the raw binary bytes are ingested and hashed using the browser and Workers `crypto.subtle.digest('SHA-256', buffer)` Web Crypto API.
2. The 64-character hexadecimal digest is permanently recorded in the D1 `report_attachments` table alongside the private R2 object key.
3. Upon review, an expert or auditor can click "Recalculate SHA-256". The server streams the current bytes from R2, computes the SHA-256 hash in real time, and compares it to the original recorded value. If even a single bit in the image has been modified or corrupted, the hash changes completely (due to the cryptographic avalanche effect), immediately raising an alert.

---

### Q5: Can a SHA-256 checksum alone prove who uploaded a file?
**Answer**:
No. A cryptographic checksum only proves **data integrity** (that the content has not changed relative to a trusted recorded baseline). It does not prove **authenticity** or **non-repudiation** on its own. Provenance and non-repudiation in AgriCare Cloud are provided by the application's authenticated session layer: JSON Web Tokens (JWT) signed with HMAC-SHA256, user ID foreign keys in D1, and immutable audit logs that record the actor's identity, timestamp, and IP address.

