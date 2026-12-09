# CFG PARSER LAB® — Interactive Context-Free Grammar Simulation

**Title:** Development of a Context-Free Grammar for an Arithmetic Expression Parser  
**Course:** 24CST53 (CCE-1) • Academic Year 2026–27  
**Institution:** Nagarjuna College of Engineering and Technology (NCET), Bengaluru (Autonomous under VTU)  
**Guide:** Dr. Gopinath A R (Professor & Head, Dept. of CSE)  
**Team:** Rafsha SM (`1NC24CS170`), Rajeshwari (`1NC24CS171`), Rakshitha (`1NC24CS172`), Rashid Bhat (`1NC24CS174`)

---

## 1. Project Overview

**CFG PARSER LAB®** is a frontend-only interactive educational simulation built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide React. It demonstrates how a Context-Free Grammar (CFG) and a deterministic LL(1) recursive-descent parser validate arithmetic expressions over the terminal alphabet:

$$\Sigma = \{\text{ID}, \text{NUM}, +, -, *, /, (, )\}$$

The application focuses **strictly on syntax recognition** — it verifies grammatical validity, operator precedence, left associativity, and bracket balancing without calculating numeric answers.

---

## 2. Grammar Documentation

### Original Context-Free Grammar $G = (V, \Sigma, P, S)$
```text
E → E + T | E - T | T
T → T * F | T / F | F
F → ( E ) | ID | NUM
```
- **$E$ (Expression):** Addition (`+`) and subtraction (`-`) — lowest precedence, left-associative.
- **$T$ (Term):** Multiplication (`*`) and division (`/`) — higher precedence, left-associative.
- **$F$ (Factor):** Identifiers (`[A-Za-z][A-Za-z0-9]*`), non-negative integers (`[0-9]+`), and nested parenthesized expressions `( E )`.

### Transformed LL(1) Grammar (Left Recursion Removed)
```text
E  → T E'
E' → + T E' | - T E' | ε
T  → F T'
T' → * F T' | / F T' | ε
F  → ( E ) | ID | NUM
```

---

## 3. Installation & Run Instructions

### Prerequisites
- Node.js v18+ and npm v9+

### Run Frontend Simulation (`npm run dev`)
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

### Build Production Bundle
```bash
cd frontend
npm run build
npm run preview
```

*(Optional)* A unified local FastAPI server wrapper is also available via `python run.py` (`http://localhost:8000/`).

---

## 4. Parser Architecture

- `frontend/src/parser/types.ts` — Core TypeScript interfaces (`Token`, `ParseTreeNode`, `ASTNode`, `ParserStep`, `ParserResult`, `TestCase`, `DerivationStep`).
- `frontend/src/parser/tokenizer.ts` — Lexical analyzer implementing $\Sigma = \{\text{ID}, \text{NUM}, +, -, *, /, (, )\}$, whitespace skipping, decimal rejection (`3.14`), and exact error positions.
- `frontend/src/parser/parser.ts` — Recursive-descent LL(1) parser generating dynamic step logs, LIFO predictive stack traces (`Z0` bottom marker), both the **LL(1) Parse Tree** (`E, E', T, T', F, ε`) and **Original CFG Parse Tree** (`E, T, F`), **Leftmost Derivations**, and syntax error diagnostics.
- `frontend/src/parser/parseTreeBuilder.ts` — 2D non-overlapping SVG tree layout and AST collapse logic.
- `frontend/src/parser/grammar.ts` — Original CFG, transformed LL(1) rules, and `FIRST`/`FOLLOW` sets (Table 6.1).
- `frontend/src/parser/testCases.ts` — All 14 Table 7.1 test cases executed dynamically by the parser.
- `frontend/src/components/lab/` — `SiteHeader.tsx`, `HeroSection.tsx`, `IdeaSection.tsx`, `LiveLab.tsx`, `ParserStateGraph.tsx`, `StackVisualizer.tsx`, `ParseTreeLabView.tsx`, `FormalGrammarSection.tsx`, `TestSuiteSection.tsx`, `TheorySection.tsx`, `SiteFooter.tsx`.

---

## 5. Official 14 Report Test Cases (Table 7.1)

| # | Expression | Expected | Actual | Status |
|---|---|---|---|---|
| 01 | `a+b` | ACCEPT | ACCEPT | PASS |
| 02 | `8*3-2` | ACCEPT | ACCEPT | PASS |
| 03 | `(a+b)/c` | ACCEPT | ACCEPT | PASS |
| 04 | `x1 + 25 / y` | ACCEPT | ACCEPT | PASS |
| 05 | `a + * b` | REJECT | REJECT | PASS |
| 06 | `(a+b` | REJECT | REJECT | PASS |
| 07 | `a b` | REJECT | REJECT | PASS |
| 08 | `a / / b` | REJECT | REJECT | PASS |
| 09 | `(7-2)*(x+1)` | ACCEPT | ACCEPT | PASS |
| 10 | `a +` | REJECT | REJECT | PASS |
| 11 | `10-3-2` | ACCEPT | ACCEPT | PASS |
| 12 | `((a))` | ACCEPT | ACCEPT | PASS |
| 13 | `a $ b` | REJECT | REJECT | PASS |
| 14 | `()` | REJECT | REJECT | PASS |

**Pass Rate:** `14 / 14 (100%)`

---

## 6. Instructions for Faculty Demonstration

1. **Header & Overview:** Show the `CFG PARSER LAB®` status badge (`READY` / `PARSING` / `ACCEPTED` / `REJECTED`), Ivory/Dark theme toggle, and 3-card theoretical overview.
2. **Precedence Demo (`a + b * 3`):** Click `a + b * 3` in the Live Parser, click **Step-by-Step Mode**, and step through using **Next / Play**. Show how `T → F T'` groups `b * 3` inside `T` before `E' → + T E'` finishes addition. Switch to **Parse Tree, AST & Derivation** to compare the **LL(1) Tree** (with `E'`, `T'`, `ε`), **CFG Tree**, **AST**, and **Leftmost Derivation**.
3. **Associativity Demo (`10 - 3 - 2`):** Load `10 - 3 - 2` and inspect the **CFG Tree** and **Precedence Pyramid** (`#precedence`) to verify `(10 - 3) - 2`.
4. **Syntax Error Simulation:** Load `a + * b`, `(a + b`, `a $ b`, or `()` to demonstrate the token acceptance chain (`a → Accepted`, `+ → Accepted`, `* → Error`), exact error pointer (`▲`), expected tokens, and violated rule.
5. **Batch Verification:** Scroll to **Test Cases (14)** and click **Run All Tests** to verify all 7 valid and 7 invalid report expressions pass (`14/14`, `100%`).

---

## 7. Scope & Limitations

- Syntax recognition only (no arithmetic evaluation or calculator output).
- Unary operators (`-a`, `+5`), decimal/floating-point values (`3.14`), exponentiation (`^`), assignment statements, function calls, and semantic/type checking are out of scope.
