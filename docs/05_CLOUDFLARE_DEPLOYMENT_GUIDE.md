# Cloudflare Deployment Guide

This guide covers local development and deployment to Cloudflare Workers, D1, R2, and Pages. Use separate Cloudflare resources for development and production.

## Local development

### Terminal 1: API and local D1

```bash
cd backend
npm ci
# Generate a local secret; keep .dev.vars out of version control.
node -e "require('node:fs').writeFileSync('.dev.vars', 'JWT_SECRET=' + require('node:crypto').randomBytes(32).toString('base64url') + '\n')"
npm run migrate:local
npm run seed:local
npx wrangler dev --port 8787
```

### Terminal 2: frontend

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:3000>. Seed data is for local demonstrations only; do not apply it to a public production database.

## Production deployment

### Authenticate and configure D1

```bash
npx wrangler login
cd backend
npx wrangler d1 create agricare-db
```

Replace the placeholder `database_id` in `backend/wrangler.toml` with the ID from the command output. Then apply only the schema:

```bash
npx wrangler d1 execute agricare-db --remote --file=./migrations/0001_initial_schema.sql
```

Do **not** apply `0002_seed_demo_data.sql` to production. It creates publicly known demonstration accounts and credentials.

### Configure the JWT secret and optional R2 bucket

Set a strong random JWT secret in the Worker secret store. Wrangler prompts for the value:

```bash
npx wrangler secret put JWT_SECRET
```

Create and bind a private R2 bucket only if attachment storage is needed. Add the binding to `wrangler.toml` and create the bucket:

```bash
npx wrangler r2 bucket create agricare-crop-images
```

### Deploy the Worker API

```bash
npx wrangler deploy
```

### Deploy the frontend to Pages

From the project root, copy `frontend/.env.example` to `frontend/.env.production` and set `VITE_API_BASE_URL` to your deployed Worker API URL, including `/api`. This file is ignored by Git.

```bash
cd frontend
npm ci
npm run build
npx wrangler pages deploy dist --project-name=agricare-cloud
```

Configure the Pages site and Worker to use your own Cloudflare project, domain, and API endpoint. Review the API's CORS policy before using it with a public deployment.
