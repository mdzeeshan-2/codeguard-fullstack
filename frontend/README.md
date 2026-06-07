# CodeGuard Frontend

Dark, terminal-inspired React SPA for the CodeGuard AI Code Review Bot.

## Live Demo

**https://mdzeeshan-codeguard.vercel.app**

## Quick Start

```bash
# Terminal 1 — Backend
cd ../finsight-backend/codeguard-backend
cp .env.example .env   # add GEMINI_API_KEY
npm run dev

# Terminal 2 — Frontend
cd codeguard-frontend
npm install
npm run dev
```

Open **http://localhost:5173**

The Vite dev server proxies `/api/*` to `http://localhost:4000`.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel setup with `mdzeeshan-codeguard` URLs.

## Environment

```env
VITE_API_URL=          # leave empty to use Vite proxy (dev)
# VITE_API_URL=https://your-api.railway.app  # production
```

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 3
- Single-file App component (portfolio spec)

## Sections

1. **Hero** — animated stats, CTA
2. **Code Review** — live AI analysis via backend
3. **PR Analysis** — simulated GitHub PR review
4. **Architecture** — visual pipeline diagram
5. **CI/CD** — GitHub Actions YAML with copy button
