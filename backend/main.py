"""
CFG PARSER LAB — FastAPI Backend
Course: 24CST53 | Nagarjuna College of Engineering and Technology (NCET), Bengaluru
Guide: Dr. Gopinath A R
Team: Rafsha SM, Rajeshwari, Rakshitha, Rashid Bhat
"""

from pathlib import Path
from typing import Dict, Any
import os

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

from models import ParseRequest, TokenizeRequest, ParseResponse, TestSuiteResponse
from parser_engine import parse_expression, run_test_suite, Tokenizer

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

app = FastAPI(
    title="CFG PARSER LAB API",
    description="Context-Free Grammar & LL(1) Recursive-Descent Parser Laboratory for Arithmetic Expressions",
    version="2.0.0",
)

# Enable CORS for flexible local development and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------------
# REST API ENDPOINTS
# -------------------------------------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "service": "CFG PARSER LAB",
        "course": "24CST53",
        "institution": "Nagarjuna College of Engineering and Technology (Autonomous under VTU)",
        "guide": "Dr. Gopinath A R",
        "team": ["Rafsha SM", "Rajeshwari", "Rakshitha", "Rashid Bhat"],
        "frontend_built": FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists()
    }


@app.post("/api/parse", response_model=Dict[str, Any])
def api_parse_expression(payload: ParseRequest):
    """
    Validates arithmetic expression against Context-Free Grammar.
    Returns: status (ACCEPTED/REJECTED), tokens, step-by-step trace, dynamic parse tree, AST.
    """
    result = parse_expression(payload.expression)
    return result


@app.post("/api/tokenize")
def api_tokenize_expression(payload: TokenizeRequest):
    """
    Performs lexical analysis only. Converts input stream into tokens.
    """
    try:
        tokenizer = Tokenizer(payload.expression)
        tokens = tokenizer.tokenize()
        return {
            "success": True,
            "expression": payload.expression,
            "tokens": [t.to_dict() for t in tokens]
        }
    except ValueError as e:
        return JSONResponse(
            status_code=400,
            content={"success": False, "error": str(e), "expression": payload.expression}
        )


@app.get("/api/test-suite")
def api_test_suite():
    """
    Runs all 14 official CCE-1 report test cases (7 valid, 7 invalid).
    Returns pass/fail status, expected vs actual, and attainment percentage.
    """
    return run_test_suite()


@app.get("/api/grammar")
def api_grammar():
    """
    Returns the formal grammar specifications: Original CFG, Transformed LL(1), and FIRST/FOLLOW sets.
    """
    return {
        "alphabet": ["ID", "NUM", "+", "-", "*", "/", "(", ")"],
        "start_symbol": "E",
        "original_cfg": [
            {"lhs": "E", "rhs": ["E + T", "E - T", "T"], "desc": "Expression (lowest precedence: +, -)"},
            {"lhs": "T", "rhs": ["T * F", "T / F", "F"], "desc": "Term (intermediate precedence: *, /)"},
            {"lhs": "F", "rhs": ["( E )", "ID", "NUM"], "desc": "Factor (highest precedence: operand/parens)"}
        ],
        "transformed_ll1": [
            {"lhs": "E", "rhs": ["T E'"], "desc": "Elimination of left recursion in E"},
            {"lhs": "E'", "rhs": ["+ T E'", "- T E'", "ε"], "desc": "Tail recursion for addition and subtraction"},
            {"lhs": "T", "rhs": ["F T'"], "desc": "Elimination of left recursion in T"},
            {"lhs": "T'", "rhs": ["* F T'", "/ F T'", "ε"], "desc": "Tail recursion for multiplication and division"},
            {"lhs": "F", "rhs": ["( E )", "ID", "NUM"], "desc": "Factor remains unchanged"}
        ],
        "first_sets": {
            "E": ["ID", "NUM", "("],
            "E'": ["+", "-", "ε"],
            "T": ["ID", "NUM", "("],
            "T'": ["*", "/", "ε"],
            "F": ["ID", "NUM", "("]
        },
        "follow_sets": {
            "E": [")", "$"],
            "E'": [")", "$"],
            "T": ["+", "-", ")", "$"],
            "T'": ["+", "-", ")", "$"],
            "F": ["*", "/", "+", "-", ")", "$"]
        }
    }

# -------------------------------------------------------------------
# FRONTEND STATIC ASSETS & SINGLE LOCALHOST INTEGRATION
# -------------------------------------------------------------------

if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/")
    def serve_frontend_root():
        index_file = FRONTEND_DIST / "index.html"
        if index_file.exists():
            return FileResponse(index_file)
        return {"message": "Frontend index.html not found. Run npm run build."}

    @app.get("/{full_path:path}")
    def serve_spa_fallback(full_path: str):
        # Allow API endpoints to fall through
        if full_path.startswith("api/") or full_path.startswith("docs") or full_path.startswith("openapi.json"):
            raise HTTPException(status_code=404, detail="API route not found")
        
        target_file = FRONTEND_DIST / full_path
        if target_file.is_file():
            return FileResponse(target_file)
        
        index_file = FRONTEND_DIST / "index.html"
        if index_file.exists():
            return FileResponse(index_file)
        
        raise HTTPException(status_code=404, detail="File not found")
else:
    @app.get("/")
    def serve_missing_frontend():
        return {
            "warning": "Frontend dist directory not found at " + str(FRONTEND_DIST),
            "instruction": "Run 'npm run build' inside frontend/ to build the React application.",
            "api_docs": "/docs"
        }
