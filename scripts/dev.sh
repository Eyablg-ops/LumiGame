#!/usr/bin/env bash
# Lance les quatre services Lumi Quest dans un seul terminal.
# Prérequis : npm install dans apps/web, venv Python avec requirements.txt, dotnet, MySQL/XAMPP démarré.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PIDS=()

cleanup() {
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
}
trap cleanup EXIT

cd "$ROOT/apps/auth-api"
dotnet run --urls http://localhost:5200 &
PIDS+=("$!")

cd "$ROOT/apps/rules-api"
dotnet run --urls http://localhost:5100 &
PIDS+=("$!")

cd "$ROOT/apps/api"
if [ -d ".venv" ]; then
  .venv/bin/python -m uvicorn app.main:app --reload --port 8000 &
else
  python3 -m uvicorn app.main:app --reload --port 8000 &
fi
PIDS+=("$!")

cd "$ROOT/apps/web"
npm run dev &
PIDS+=("$!")

printf '\nLumi Quest est prêt :\n'
printf '  Interface : http://localhost:5173\n'
printf '  API IA    : http://localhost:8000/docs\n'
printf '  Règles C# : http://localhost:5100/routines\n'
printf '  Auth C#   : http://localhost:5200/health\n'
printf '\nCtrl+C pour tout arrêter.\n'

wait
