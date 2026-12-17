# AgriCare Cloud – System Architecture Specification

## 1. Cloudflare Native Architecture Overview

AgriCare Cloud is structured using Cloudflare's serverless PaaS and edge compute stack:

```mermaid
flowchart TD
    subgraph Client ["Client Browser / Mobile PWA"]
        A[Farmer / Expert / Admin Device]
    end

    subgraph Pages ["Cloudflare Pages (Global CDN)"]
        B[Single Page Application\nReact 18 + Tailwind CSS]
    end

    subgraph Workers ["Cloudflare Workers (Edge Serverless Runtime)"]
        C[REST API Router\nHono Framework]
        D[JWT & RBAC Middleware]
        E[SHA-256 WebCrypto Engine]
    end

    subgraph Database ["Cloudflare D1 (Serverless SQLite)"]
        F[(Relational Database\n10 Relational Tables)]
        G[(Status Audit Log & Timeline)]
    end

    subgraph Storage ["Cloudflare R2 (Private Object Storage)"]
        H[(S3-Compatible Bucket\nagricare-crop-images)]
    end

    A -->|HTTPS / Port 443| B
    A -->|API Calls + JWT| C
    C --> D
    D --> E
    C -->|Prepared SQL Statements| F
    C -->|Audit Events| G
    E -->|Put / Get Object Stream| H
```

---

## 2. Key Architecture Decisions

### 2.1 Backend Runtime: Cloudflare Workers vs. Spring Boot
- **Decision**: Implemented backend directly in **Cloudflare Workers (TypeScript / Hono)**.
- **Academic Justification**: Conventional Spring Boot requires a JVM environment (such as an EC2 VM or containerized ECS instance), which incurs ongoing virtual server costs. Cloudflare Workers executes on Google V8 isolates at hundreds of edge locations globally with zero cold starts, zero baseline cost, and native bindings to Cloudflare D1 and R2.

### 2.2 Relational Layer: Cloudflare D1
- **Engine**: SQLite at the edge, offering ACID transactions and zero maintenance.
- **Relational Integrity**: Enforces `FOREIGN KEY` cascades on profiles, attachments, advisories, and status history with strict `RESTRICT` rules protecting users and reports.

### 2.3 Storage Layer: Cloudflare R2
- **Private Access**: The bucket is not accessible via public internet URLs. Every image download must be authorized through the Worker API with appropriate JWT validation.
- **Zero Egress Fees**: Unlike AWS S3 which bills data egress at \$0.09/GB, Cloudflare R2 has \$0 egress cost, making it ideal for high-resolution agricultural diagnostic photography.

