# AgriCare Cloud

AgriCare Cloud is a crop-health reporting and advisory platform for farmers, agricultural experts, and administrators. Farmers submit crop reports and photos, experts review cases and publish recommendations, and administrators oversee users and activity.

The project is built as a React single-page application and a TypeScript API for Cloudflare Workers, with D1 for relational data and optional R2 storage for report attachments.

## Features

- Role-based portals for farmers, experts, and administrators
- Crop-health reports with status tracking and expert advisories
- Image upload support and SHA-256 integrity verification
- Notifications, audit history, reference data, and dashboard summaries
- Responsive interface built with React, Tailwind CSS, and Recharts

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| API | Cloudflare Workers, Hono, TypeScript |
| Database | Cloudflare D1 (SQLite) |
| File storage | Cloudflare R2 (optional binding) |

## Repository layout

```text
backend/     Worker API, D1 migrations, and Wrangler configuration
docs/        Project, architecture, security, and deployment documentation
frontend/    React application
```

## Requirements

- Node.js 20 or newer and npm
- Cloudflare account and Wrangler CLI only for cloud deployment

## Run locally

Open two terminals from the project root.

**Terminal 1 — API and local D1**

Before starting the Worker, create `backend/.dev.vars` with a private local JWT key at least 32 characters long. From the project root, run:

```powershell
node -e "require('node:fs').writeFileSync('backend/.dev.vars', 'JWT_SECRET=' + require('node:crypto').randomBytes(32).toString('base64url') + '\n')"
```

Then start the API and local database:

```powershell
cd backend
npm ci
npm run migrate:local
npm run seed:local
npx wrangler dev --port 8787
```

**Terminal 2 — web application**

```powershell
cd frontend
npm ci
npm run dev
```

Open <http://localhost:3000>. Vite proxies `/api` requests to the local Worker on port 8787. The seed migration creates local demonstration accounts; the shared demo password is `Password@123`. These accounts and credentials are for local demonstration only—never seed them into a public production database.

The root `start-local.bat` launcher can also start both services on Windows.

## Cloud deployment

See [the Cloudflare deployment guide](docs/05_CLOUDFLARE_DEPLOYMENT_GUIDE.md) for D1 setup, production secrets, R2 configuration, and Pages deployment. Replace the sample D1 database ID and configure your own API URL before deploying. Production deployment must not apply the demo seed migration.

## Project documentation

- [Project report](docs/01_PROJECT_REPORT.md)
- [System architecture](docs/02_SYSTEM_ARCHITECTURE.md)
- [Database schema](docs/03_ER_AND_DATABASE_SCHEMA.md)
- [Security and integrity](docs/04_SECURITY_SHA256_INTEGRITY.md)
- [Cloudflare deployment](docs/05_CLOUDFLARE_DEPLOYMENT_GUIDE.md)
- [Assessment mapping](docs/06_COLLEGE_ASSESSMENT_MAPPING.md)
- [Viva questions and answers](docs/07_VIVA_QUESTIONS_AND_ANSWERS.md)

## Development checks

```powershell
cd frontend
npm ci
npm run build

cd ..\backend
npm ci
npx tsc --noEmit
```

These checks also run in GitHub Actions for pushes and pull requests.
