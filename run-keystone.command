#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

PIDS=()
cleanup() {
  if [[ ${#PIDS[@]} -gt 0 ]]; then
    echo ""
    echo "Stopping Keystone services..."
    kill "${PIDS[@]}" 2>/dev/null || true
    wait "${PIDS[@]}" 2>/dev/null || true
  fi
}
trap cleanup INT TERM EXIT

# 1. Ensure MongoDB is running
if ! mongosh --quiet --eval "db.runCommand({ ping: 1 })" >/dev/null 2>&1; then
  echo "MongoDB is not responding on 127.0.0.1:27017. Starting via Homebrew..."
  if command -v brew >/dev/null 2>&1; then
    brew services start mongodb-community || true
    sleep 2
  fi
fi

# 2. Seed database if empty or --reset-seed requested
if [[ "${1:-}" == "--reset-seed" ]]; then
  echo "Resetting and seeding MongoDB database..."
  npm --prefix "$ROOT_DIR/api-node" run seed -- --reset
else
  PROP_COUNT="$(mongosh --quiet keystone_property --eval "db.properties.countDocuments({})" 2>/dev/null || echo "0")"
  if [[ "$PROP_COUNT" == "0" ]]; then
    echo "Seeding MongoDB database with sample Keystone properties..."
    npm --prefix "$ROOT_DIR/api-node" run seed
  fi
fi

# 3. Start Python FastAPI Analytics Service (port 8000)
if lsof -iTCP:8000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Python Analytics API already running on http://127.0.0.1:8000"
else
  echo "Starting Keystone Python Analytics API on http://127.0.0.1:8000 ..."
  "$ROOT_DIR/api-python/.venv/bin/uvicorn" app.main:app --app-dir "$ROOT_DIR/api-python" --host 127.0.0.1 --port 8000 &
  PIDS+=($!)
fi

# 4. Start Node.js Express API Gateway (port 4000)
if lsof -iTCP:4000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Node.js API Gateway already running on http://127.0.0.1:4000"
else
  echo "Starting Keystone Node.js API Gateway on http://127.0.0.1:4000 ..."
  npm --prefix "$ROOT_DIR/api-node" run start &
  PIDS+=($!)
fi

# 5. Start React Vite Web & Admin App (port 5173)
if lsof -iTCP:5173 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "React Web App already running on http://127.0.0.1:5173"
else
  echo "Starting Keystone React MVVM Web App on http://127.0.0.1:5173 ..."
  npm --prefix "$ROOT_DIR/web" run dev &
  PIDS+=($!)
fi

echo ""
echo "=================================================="
echo "  Keystone Property Platform is ready:"
echo "  - Web & Admin App:  http://127.0.0.1:5173"
echo "  - API Swagger Docs: http://127.0.0.1:4000/api/v1/docs"
echo "  - Python FastAPI:   http://127.0.0.1:8000/docs"
echo "=================================================="
echo "Press Ctrl+C to stop services started by this launcher."

if [[ ${#PIDS[@]} -gt 0 ]]; then
  wait
fi
