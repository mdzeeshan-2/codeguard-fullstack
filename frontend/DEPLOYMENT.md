# CodeGuard Deployment Guide

Deploy **CodeGuard** full stack on Vercel with URLs under your name:

| Service | Vercel Project Name | Live URL |
|---------|---------------------|----------|
| Frontend | `mdzeeshan-codeguard` | https://mdzeeshan-codeguard.vercel.app |
| Backend API | `mdzeeshan-codeguard-api` | https://mdzeeshan-codeguard-api.vercel.app |

---

## Prerequisites

- GitHub account ([mdzeeshan-2](https://github.com/mdzeeshan-2))
- [Vercel](https://vercel.com) account (free)
- Optional: [Google Gemini API key](https://aistudio.google.com/apikey) (free) for live AI reviews

---

## Part 1 — Push to GitHub

CodeGuard lives in subfolders of your existing repos:

```bash
# Backend
cd /Users/mdzeeshan/projects/finsight-backend
git add codeguard-backend/
git commit -m "Add CodeGuard AI code review API"
git push origin main

# Frontend
cd /Users/mdzeeshan/projects/finsight-frontend
git add codeguard-frontend/
git commit -m "Add CodeGuard AI code review frontend"
git push origin main
```

Repos:
- https://github.com/mdzeeshan-2/finsight-backend
- https://github.com/mdzeeshan-2/finsight-frontend

---

## Part 2 — Deploy Backend API (Vercel)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import **`finsight-backend`** from GitHub
3. Set **Project Name** → `mdzeeshan-codeguard-api`
4. Set **Root Directory** → `codeguard-backend`
5. Framework Preset → **Other**
6. Build Command → `npm run build`
7. Output Directory → leave empty (serverless)

### Environment Variables (Vercel → Settings → Environment Variables)

| Name | Value |
|------|-------|
| `NODE_ENV` | `production` |
| `AI_PROVIDER` | `gemini` |
| `GEMINI_API_KEY` | Your Gemini API key |
| `CORS_ORIGIN` | `https://mdzeeshan-codeguard.vercel.app,http://localhost:5173` |

8. Click **Deploy**
9. Test: `https://mdzeeshan-codeguard-api.vercel.app/api/health`

---

## Part 3 — Deploy Frontend (Vercel)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import **`finsight-frontend`** from GitHub
3. Set **Project Name** → `mdzeeshan-codeguard`
4. Set **Root Directory** → `codeguard-frontend`
5. Framework Preset → **Vite**
6. Build Command → `npm run build`
7. Output Directory → `dist`

### Environment Variables

| Name | Value |
|------|-------|
| `VITE_API_URL` | `https://mdzeeshan-codeguard-api.vercel.app` |

(No trailing slash)

8. Click **Deploy**
9. Open: **https://mdzeeshan-codeguard.vercel.app**

---

## Part 4 — Local Development

### Terminal 1 — Backend

```bash
cd /Users/mdzeeshan/projects/finsight-backend/codeguard-backend
chmod +x start-local.sh
./start-local.sh
```

API: http://localhost:4000

### Terminal 2 — Frontend

```bash
cd /Users/mdzeeshan/projects/finsight-frontend/codeguard-frontend
chmod +x start-local.sh
./start-local.sh
```

App: http://localhost:5173

The Vite dev server proxies `/api/*` to the backend automatically.

**Demo mode:** If you don't set `GEMINI_API_KEY`, the backend runs in demo mode with mock AI responses so you can test the UI immediately.

---

## End-to-End Test Checklist

| # | Test | Expected |
|---|------|----------|
| 1 | Open frontend URL | Hero page loads with animated stats |
| 2 | Click "Analyze Code" | Review results with score, issues, security |
| 3 | Simulate PR Review | PR card with comments and merge readiness |
| 4 | Architecture section | Pipeline diagram renders |
| 5 | CI/CD section | YAML loads with copy button |
| 6 | `GET /api/health` | `{ "status": "healthy" }` |

---

## Troubleshooting

**CORS errors:** Ensure `CORS_ORIGIN` on the backend includes your exact frontend Vercel URL.

**Blank API responses:** Set `VITE_API_URL` on the frontend and redeploy.

**AI review fails in production:** Add `GEMINI_API_KEY` to the backend Vercel project.

**404 on API routes:** Confirm backend Root Directory is `codeguard-backend` and `vercel.json` rewrites are present.

---

## Author

**Md Zeeshan** — [GitHub](https://github.com/mdzeeshan-2)
