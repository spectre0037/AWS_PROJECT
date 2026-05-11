# University Event Management Platform

This repository contains the full-stack University Event Management Platform (frontend + backend) and is prepared for deployment on AWS (EC2 / Elastic Beanstalk, S3, Cognito, RDS PostgreSQL).

This repo includes:
- `event-management-backend/` — Node.js + Express backend
- `front-end/` — React + Vite frontend
- `PROJECT_SUMMARY.md` — Detailed project summary and architecture

## Quickstart (local development)

1. Copy environment file and set values:

```powershell
copy .env.example .env
# then open .env and fill values
```

2. Install backend dependencies and start backend (dev):

```powershell
cd event-management-backend
npm install
npm run dev
```

3. Install frontend dependencies and start frontend (dev):

```powershell
cd ../front-end
npm install
npm run dev
```

4. Visit the frontend dev server (Vite will print the URL, e.g. http://localhost:5173) and the backend at `http://localhost:5000` by default.

## Environment variables
Fill values in `.env` (copy from `.env.example`). Do NOT commit secrets to Git.

## Preparing for GitHub
1. Initialize git (if not initialized):

```bash
git init
git add .
git commit -m "chore: initial commit"
```

2. Create a new GitHub repository and add remote:

```bash
git remote add origin https://github.com/your-username/your-repo.git
git branch -M main
git push -u origin main
```

## CI (GitHub Actions)
A basic CI workflow is included at `.github/workflows/ci.yml` which installs dependencies and builds the frontend.

## Deployment notes
- Backend: Deploy to Elastic Beanstalk or EC2. Use the provided `Procfile` in backend. Configure environment variables in EB console.
- Frontend: Build with `npm run build` and serve via S3 + CloudFront or Vercel/Netlify.
- Database: Use AWS RDS PostgreSQL. Update `DB_HOST`, `DB_USER`, `DB_PASSWORD`, etc. in environment.
- Authentication: Configure Amazon Cognito user pools and client IDs, then update env vars.

## Security
- Do not commit `.env` or AWS keys. Use GitHub Secrets for CI and AWS credentials for deployments.

## Files added to help GitHub preparation
- `.gitignore` — ignore node_modules, env, logs, uploads
- `.gitattributes` — normalize line endings for markdown/json
- `.env.example` — example env variables to copy
- `LICENSE` — MIT license
- `.github/workflows/ci.yml` — basic CI to install deps and build frontend

For full project details and architecture, see `PROJECT_SUMMARY.md`.
