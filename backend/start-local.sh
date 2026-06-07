#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
  echo ""
  echo "⚠️  Edit .env and add your GEMINI_API_KEY before running."
  echo "   Get a FREE key at: https://aistudio.google.com/apikey"
  echo ""
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install
fi

echo "Starting CodeGuard API on http://localhost:4000"
npm run dev
