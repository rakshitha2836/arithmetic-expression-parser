#!/usr/bin/env python3
"""
CFG PARSER LAB — Unified Local Server Runner
Course: 24CST53 | Nagarjuna College of Engineering and Technology (NCET), Bengaluru
Guide: Dr. Gopinath A R
Team: Rafsha SM, Rajeshwari, Rakshitha, Rashid Bhat

Runs FastAPI backend and serves the interactive React frontend on a unified single localhost port:
http://localhost:8000/
"""

import sys
import os
import socket
import argparse
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"
FRONTEND_DIST = FRONTEND_DIR / "dist"
BACKEND_DIR = ROOT_DIR / "backend"

VENV_PYTHON_WIN = BACKEND_DIR / ".venv" / "Scripts" / "python.exe"
VENV_PYTHON_UNIX = BACKEND_DIR / ".venv" / "bin" / "python"

def get_local_ip() -> str:
    """Detect active LAN IP address."""
    if os.environ.get("RENDER"):
        return "0.0.0.0"
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

def check_and_switch_venv():
    """Ensure running inside backend virtual environment if available."""
    in_venv = sys.prefix != sys.base_prefix
    if not in_venv:
        target_python = None
        if os.name == "nt" and VENV_PYTHON_WIN.exists():
            target_python = str(VENV_PYTHON_WIN)
        elif VENV_PYTHON_UNIX.exists():
            target_python = str(VENV_PYTHON_UNIX)

        if target_python and target_python != sys.executable:
            sys.exit(subprocess.call([target_python] + sys.argv))

def check_dependencies():
    """Verify backend requirements."""
    try:
        import fastapi
        import uvicorn
        import pydantic
    except ImportError as e:
        print(f"[ERROR] Missing required Python dependency: {e.name}")
        req_file = BACKEND_DIR / "requirements.txt"
        if req_file.exists():
            print("[*] Installing backend dependencies...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", str(req_file)])

def check_and_build_frontend():
    """Verify that the frontend production build exists."""
    index_html = FRONTEND_DIST / "index.html"
    if not index_html.exists():
        print("[*] Production frontend build missing. Building React app...")
        npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
        try:
            if not (FRONTEND_DIR / "node_modules").exists():
                print("[*] Installing frontend npm packages...")
                subprocess.check_call([npm_cmd, "install"], cwd=str(FRONTEND_DIR))
            subprocess.check_call([npm_cmd, "run", "build"], cwd=str(FRONTEND_DIR))
            print("[OK] Frontend built successfully.")
        except Exception as err:
            print(f"[WARNING] Could not build frontend automatically: {err}")
    else:
        print("[OK] Production frontend verified (frontend/dist/index.html).")

def print_banner(host: str, port: int, local_ip: str):
    print("\n" + "=" * 80)
    print("   CFG PARSER LAB — Interactive Context-Free Grammar Simulation")
    print("   Course: 24CST53 | Nagarjuna College of Engineering and Technology (NCET)")
    print("   Guide:  Dr. Gopinath A R")
    print("   Team:   Rafsha SM, Rajeshwari, Rakshitha, Rashid Bhat")
    print("=" * 80)
    print("   Status: UNIFIED APPLICATION SERVER ACTIVE")
    print("")
    print(f"   [BROWSER UI]   Interactive Lab  : http://localhost:{port}/")
    print(f"   [API DOCS]     Swagger UI Docs  : http://localhost:{port}/docs")
    print(f"   [API SPEC]     OpenAPI Spec     : http://localhost:{port}/openapi.json")
    print(f"   [HEALTH CHECK] System Health    : http://localhost:{port}/api/health")
    print(f"   [TEST SUITE]   14 Test Cases    : http://localhost:{port}/api/test-suite")
    print(f"   [NETWORK LAN]  Mobile / Remote  : http://{local_ip}:{port}/")
    print("=" * 80)
    print("   Press CTRL+C to safely terminate the server.\n")

def main():
    default_port = int(os.environ.get("PORT", "8000"))
    parser = argparse.ArgumentParser(description="CFG PARSER LAB Unified Server")
    parser.add_argument("--host", default="0.0.0.0", help="Host interface to bind (default: 0.0.0.0)")
    parser.add_argument("--port", type=int, default=default_port, help="Port to listen on (default: $PORT or 8000)")
    parser.add_argument("--reload", action="store_true", help="Enable uvicorn auto-reload")
    args = parser.parse_args()

    check_and_switch_venv()
    check_dependencies()
    check_and_build_frontend()

    local_ip = get_local_ip()
    print_banner(args.host, args.port, local_ip)

    import uvicorn
    # Add backend dir to sys.path so backend.main can import local modules
    if str(BACKEND_DIR) not in sys.path:
        sys.path.insert(0, str(BACKEND_DIR))

    uvicorn.run(
        "main:app",
        host=args.host,
        port=args.port,
        reload=args.reload,
        app_dir=str(BACKEND_DIR),
        log_level="info",
    )

if __name__ == "__main__":
    main()
