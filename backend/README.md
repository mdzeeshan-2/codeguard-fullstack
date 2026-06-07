# CodeGuard Backend

Agentic AI Code Review Bot — REST API server. Proxies AI requests securely so API keys never reach the browser.

## Architecture

```
Frontend (React SPA)
       │
       ▼
┌─────────────────────────────────────┐
│         CodeGuard API (Express)      │
│  POST /api/review/code               │
│  POST /api/review/pr                 │
│  GET  /api/cicd/workflow             │
│  GET  /api/architecture              │
└──────────────┬──────────────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
  Google Gemini    Anthropic Claude
  (FREE default)   (optional, paid)
```

## Quick Start

```bash
# Terminal 1 — Backend
cd codeguard-backend
chmod +x start-local.sh
./start-local.sh

# Terminal 2 — Frontend
cd ../finsight-frontend/codeguard-frontend
chmod +x start-local.sh
./start-local.sh
```

Open **http://localhost:5173**

Or run both from the backend repo root:

```bash
chmod +x start-codeguard.sh
./start-codeguard.sh
```

**Demo mode:** Runs with mock AI responses if no `GEMINI_API_KEY` is set. Add a free key from [Google AI Studio](https://aistudio.google.com/apikey) for live analysis.

## Live Demo (Vercel)

| | |
|---|---|
| **App** | https://mdzeeshan-codeguard.vercel.app |
| **API** | https://mdzeeshan-codeguard-api.vercel.app |

See [DEPLOYMENT.md](../finsight-frontend/codeguard-frontend/DEPLOYMENT.md) for full Vercel + GitHub setup.

## API Endpoints

### Health Check
```
GET /api/health
```

### Code Review
```
POST /api/review/code
Content-Type: application/json

{
  "code": "function add(a, b) { return a + b; }",
  "language": "JavaScript"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 85,
    "grade": "B",
    "summary": "...",
    "issues": [{ "severity": "warning", "line": 1, "title": "...", "description": "...", "suggestion": "..." }],
    "security": { "safe": true, "vulnerabilities": [] },
    "metrics": { "complexity": 20, "maintainability": 80, "performance": 90, "security": 85 },
    "positives": ["Clean function signature"]
  },
  "meta": { "provider": "gemini", "model": "gemini-2.0-flash", "latencyMs": 1234 }
}
```

### PR Analysis (Simulated)
```
POST /api/review/pr
Content-Type: application/json

{
  "prUrl": "https://github.com/facebook/react/pull/12345"
}
```

### CI/CD Workflow YAML
```
GET /api/cicd/workflow
```

### Architecture Diagram Data
```
GET /api/architecture
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | Server port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `AI_PROVIDER` | `gemini` | `gemini` (free) or `anthropic` |
| `GEMINI_API_KEY` | — | Required when using Gemini |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model name |
| `ANTHROPIC_API_KEY` | — | Required when using Anthropic |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-20250514` | Claude model name |
| `RATE_LIMIT_MAX` | `30` | Max requests per 15 min per IP |

---

## Free API Signup — Google Gemini (Recommended)

Google Gemini is **completely free** for development with generous rate limits.

### Step-by-step

1. Go to **[Google AI Studio](https://aistudio.google.com/apikey)**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Select or create a Google Cloud project (any name works)
5. Copy the generated API key
6. Paste it in your `.env` file:
   ```
   AI_PROVIDER=gemini
   GEMINI_API_KEY=AIzaSy...your_key_here
   ```

### Free tier limits (as of 2025)
- **gemini-2.0-flash**: 15 requests/minute, 1M tokens/day, 1,500 requests/day
- No credit card required

---

## Alternative — Anthropic Claude (Paid with Trial Credits)

Anthropic is **not free** long-term, but new accounts receive ~$5 in trial credits.

### Step-by-step

1. Go to **[Anthropic Console](https://console.anthropic.com/)**
2. Create an account and verify email
3. Navigate to **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-...`)
5. Update `.env`:
   ```
   AI_PROVIDER=anthropic
   ANTHROPIC_API_KEY=sk-ant-...your_key_here
   ANTHROPIC_MODEL=claude-sonnet-4-20250514
   ```

> **Note:** Once trial credits are used, you'll need to add a payment method. For a portfolio project, Gemini is the better choice.

---

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express 4
- **Language:** TypeScript 5
- **Validation:** Zod
- **Security:** Helmet, CORS, rate limiting

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run production build |
| `npm run typecheck` | Type-check without emitting |

## Project Structure

```
codeguard-backend/
├── src/
│   ├── index.ts              # App entry point
│   ├── config/env.ts         # Environment config
│   ├── routes/
│   │   ├── health.routes.ts  # Health, info, CI/CD, architecture
│   │   └── review.routes.ts  # Code review & PR analysis
│   ├── services/
│   │   ├── ai.service.ts     # Gemini / Anthropic client
│   │   └── review.service.ts # Review business logic
│   ├── prompts/
│   │   └── review.prompts.ts # AI system prompts
│   ├── schemas/
│   │   └── review.schemas.ts # Zod request validation
│   ├── types/
│   │   └── review.types.ts   # TypeScript interfaces
│   ├── middleware/
│   │   └── errorHandler.ts   # Global error handling
│   ├── data/
│   │   └── staticContent.ts  # CI/CD YAML & architecture data
│   └── utils/
│       └── jsonParser.ts     # Parse AI JSON responses
├── .env.example
├── package.json
└── tsconfig.json
```

## License

MIT
