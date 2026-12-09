#!/usr/bin/env bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
if [ -f "backend/.venv/bin/python" ]; then
    backend/.venv/bin/python run.py --host 0.0.0.0 --port 8000 "$@"
elif command -v python3 &>/dev/null; then
    python3 run.py --host 0.0.0.0 --port 8000 "$@"
else
    python run.py --host 0.0.0.0 --port 8000 "$@"
fi

