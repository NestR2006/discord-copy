#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/src/backend"
FRONTEND_DIR="$ROOT_DIR/src/frontend"

log() { echo "[$(date '+%H:%M:%S')] $*"; }

log "Backend dependecies"
[[ -d venv ]] || python3 -m venv venv

if [[ -f venv/bin/activate ]]; then
    source venv/bin/activate
else
    source venv/Scripts/activate
fi

python -m pip install -r requirements.txt

cd "$BACKEND_DIR"

if [[ ! -f .env ]]; then
    cp .env.example .env
    log "Created .env, fill it in and run the script again"
    exit 0
fi

log "Frontend setup"
cd "$FRONTEND_DIR"
npm install
npm run build

log "Backend startup"
cd "$ROOT_DIR/src"
uvicorn backend.main:app --reload