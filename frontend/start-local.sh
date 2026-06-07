#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install
fi

echo "Starting CodeGuard Frontend on http://localhost:5173"
echo "Make sure the backend is running: cd ../finsight-backend/codeguard-backend && ./start-local.sh"
npm run dev
