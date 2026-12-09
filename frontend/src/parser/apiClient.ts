// src/parser/apiClient.ts
// Connects CFG PARSER LAB UI to the live Python FastAPI backend with seamless client fallback,
// plus AST semantic evaluation for the interactive working model.

import { ASTNode, ParserResult } from './types';
import { parseArithmeticExpression } from './parser';
import { runReportTestSuite, TestSuiteSummary } from './testCases';

export type EngineSource = 'python-fastapi' | 'client-ts';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export async function parseExpressionWithBackend(
  expression: string,
  signal?: AbortSignal
): Promise<{ result: ParserResult; source: EngineSource }> {
  try {
    const res = await fetch(`${API_BASE}/api/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expression }),
      signal: signal ?? AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const data = (await res.json()) as ParserResult;
      if (data && typeof data.isValid === 'boolean' && Array.isArray(data.steps)) {
        return { result: data, source: 'python-fastapi' };
      }
    }
  } catch {
    // Fall back to deterministic client-side engine when backend is unavailable
  }
  return { result: parseArithmeticExpression(expression), source: 'client-ts' };
}

export async function runTestSuiteWithBackend(): Promise<{
  summary: TestSuiteSummary;
  source: EngineSource;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/test-suite`, {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const data = (await res.json()) as TestSuiteSummary;
      if (data && Array.isArray(data.results) && data.results.length === 14) {
        return { summary: data, source: 'python-fastapi' };
      }
    }
  } catch {
    // Fall back to client-side verification suite
  }
  return { summary: runReportTestSuite(), source: 'client-ts' };
}

export interface ASTEvalResult {
  ok: boolean;
  value?: number;
  groupedExpr: string;
  error?: string;
}

export function evaluateAST(
  node: ASTNode | null,
  env: Record<string, number>
): ASTEvalResult {
  if (!node) {
    return { ok: false, groupedExpr: '—', error: 'No AST available' };
  }

  const evalNode = (n: ASTNode): { val: number; expr: string } => {
    if (n.type === 'NUMBER') {
      const num = Number(n.value ?? 0);
      return { val: num, expr: String(n.value ?? '0') };
    }
    if (n.type === 'IDENTIFIER') {
      const name = n.value ?? 'id';
      const val = env[name];
      if (val === undefined || Number.isNaN(val)) {
        throw new Error(`Bind a numeric value for '${name}' to evaluate`);
      }
      return { val, expr: `${name}(${val})` };
    }

    const left = n.left ? evalNode(n.left) : { val: 0, expr: '0' };
    const right = n.right ? evalNode(n.right) : { val: 0, expr: '0' };
    const op = n.op ?? '+';

    let val = 0;
    switch (op) {
      case '+':
        val = left.val + right.val;
        break;
      case '-':
        val = left.val - right.val;
        break;
      case '*':
        val = left.val * right.val;
        break;
      case '/':
        if (right.val === 0) {
          throw new Error('Division by zero during AST evaluation');
        }
        val = left.val / right.val;
        break;
    }

    return { val, expr: `(${left.expr} ${op} ${right.expr})` };
  };

  try {
    const out = evalNode(node);
    return {
      ok: true,
      value: Number.isInteger(out.val) ? out.val : Number(out.val.toFixed(6)),
      groupedExpr: out.expr,
    };
  } catch (err: any) {
    return {
      ok: false,
      groupedExpr: '—',
      error: err?.message || 'Evaluation unavailable',
    };
  }
}
