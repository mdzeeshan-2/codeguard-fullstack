# CodeGuard Fullstack

A full-stack AI-powered code review platform built by **Md Zeeshan**.

CodeGuard lets developers paste code, run automated review checks, simulate PR analysis, and view architecture/CI-CD guidance in one polished web app.

## Live URLs

- **Frontend App:** https://mdzeeshan-codeguard.vercel.app
- **Backend API:** https://mdzeeshan-codeguard-api.vercel.app/api/health

## What This Project Does

- AI-style code review scoring with issues, security findings, and suggestions
- PR analysis simulation (summary, comments, merge readiness)
- CI/CD workflow preview and copy
- Architecture visualization for the review pipeline
- Demo mode support (works even without API keys)

## Project Structure

- `frontend/` — React + Vite + TypeScript UI
- `backend/` — Express + TypeScript API (Vercel-ready)

## Local Setup

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Backend runs on: `http://localhost:4000`

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

## Deployment

- Frontend deployed on Vercel: https://mdzeeshan-codeguard.vercel.app
- Backend deployed on Vercel: https://mdzeeshan-codeguard-api.vercel.app

## Author

**Md Zeeshan**
- GitHub: https://github.com/mdzeeshan-2
