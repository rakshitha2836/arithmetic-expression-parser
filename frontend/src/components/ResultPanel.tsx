// src/components/ResultPanel.tsx
import React from 'react';
import { CheckCircle2, XCircle, FileText, ArrowRight } from 'lucide-react';
import { ParserResult } from '../parser/types';

interface ResultPanelProps {
  result: ParserResult | null;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({ result }) => {
  if (!result) return null;

  if (result.isValid) {
    return (
      <div className="p-5 rounded-2xl border bg-emerald-950/20 border-emerald-500/30 text-emerald-200 shadow-xl shadow-emerald-900/10 transition-all">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-2xl shadow-inner">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-emerald-400">
                  ✓ ACCEPTED
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                  L(G) Compliant
                </span>
              </div>
              <p className="text-sm font-medium text-emerald-200/90 mt-0.5">
                Expression belongs to the grammar.
              </p>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-400 bg-slate-900/80 px-4 py-2.5 rounded-xl border border-slate-800">
            <div>Tokens Scanned: <span className="text-emerald-400 font-bold">{result.tokens.length - 1}</span></div>
            <div>Parsing Steps: <span className="text-indigo-400 font-bold">{result.steps.length}</span></div>
          </div>
        </div>

        {/* Educational Summary */}
        <div className="mt-4 pt-3 border-t border-emerald-500/20 text-xs text-slate-300 flex items-start gap-2">
          <FileText className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {result.explanation}
          </p>
        </div>
      </div>
    );
  }

  // Invalid expression
  return (
    <div className="p-5 rounded-2xl border bg-rose-950/20 border-rose-500/30 text-rose-200 shadow-xl shadow-rose-900/10 transition-all">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold text-2xl shadow-inner">
            <XCircle className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-rose-400">
                ✕ REJECTED
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono font-bold">
                Syntax Error
              </span>
            </div>
            <p className="text-sm font-medium text-rose-200/90 mt-0.5">
              Expression does not belong to the grammar.
            </p>
          </div>
        </div>

        <div className="text-xs font-mono text-rose-400 bg-slate-900/80 px-4 py-2.5 rounded-xl border border-slate-800">
          Status: <span className="font-bold">REJECT</span>
        </div>
      </div>

      {/* Concise Error Reason */}
      <div className="mt-4 pt-3 border-t border-rose-500/20 space-y-1">
        <span className="text-[11px] uppercase tracking-wider font-mono font-bold text-rose-400">
          Diagnostic Reason:
        </span>
        <p className="text-sm font-mono text-rose-100 bg-rose-950/40 p-3 rounded-xl border border-rose-500/30">
          {result.errorMessage}
        </p>
      </div>
    </div>
  );
};
