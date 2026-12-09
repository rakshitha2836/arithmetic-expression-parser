// src/components/ErrorPanel.tsx
import React from 'react';
import { AlertTriangle, MapPin, Code2, AlertOctagon, HelpCircle } from 'lucide-react';
import { ParserResult } from '../parser/types';

interface ErrorPanelProps {
  result: ParserResult;
}

export const ErrorPanel: React.FC<ErrorPanelProps> = ({ result }) => {
  if (result.isValid) return null;

  const raw = result.rawInput;
  const errPos = result.errorPosition ?? 0;

  // Visual error marker: input string with red pointer
  const before = raw.slice(0, errPos);
  const badChar = raw[errPos] || ' ';
  const after = raw.slice(errPos + 1);

  return (
    <div className="bg-[#121826] border border-rose-500/40 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center gap-2 border-b border-rose-500/20 pb-3">
        <AlertOctagon className="w-5 h-5 text-rose-400" />
        <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-rose-300">
          Syntax Error Simulation &amp; Rule Violation Analysis
        </h3>
      </div>

      {/* Visual Marker on Expression */}
      <div className="space-y-1.5 bg-[#090D16] p-4 rounded-xl border border-slate-800 font-mono text-sm">
        <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold block mb-1">
          Error Location in Input Stream:
        </span>
        <div className="text-slate-300 tracking-wider overflow-x-auto whitespace-pre">
          <span>{before}</span>
          <span className="bg-rose-600 text-white font-bold px-1 py-0.5 rounded shadow">
            {badChar === ' ' ? '␣' : badChar}
          </span>
          <span>{after}</span>
        </div>
        <div className="text-rose-400 text-xs tracking-wider overflow-x-auto whitespace-pre select-none">
          {' '.repeat(Math.max(0, before.length))}
          <span className="font-bold">▲ Error Position: {errPos}</span>
        </div>
      </div>

      {/* Error Breakdown Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Actual Token Found</span>
          <p className="text-sm font-bold text-rose-400 truncate">
            {result.actualToken ? `'${result.actualToken}'` : 'None / EOF'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Parser Function</span>
          <p className="text-sm font-bold text-indigo-400 truncate">
            {result.errorFunction || 'parse_expression()'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Expected Category</span>
          <p className="text-sm font-bold text-cyan-400 truncate">
            Factor: ID, NUM, or (
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold block text-[10px]">Grammar Constraint</span>
          <p className="text-sm font-bold text-amber-400 truncate">
            Binary operator operand required
          </p>
        </div>
      </div>

      {/* Explanation of Grammar Violation */}
      <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-rose-300">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          <span>Grammar Specification Rule Violation:</span>
        </div>
        <p className="leading-relaxed text-slate-400">
          Every binary operator (<code className="text-amber-300 font-mono">+</code>, <code className="text-amber-300 font-mono">-</code>, <code className="text-amber-300 font-mono">*</code>, <code className="text-amber-300 font-mono">/</code>) strictly requires a valid operand factor on both sides according to productions <code className="text-indigo-300 font-mono">E → E + T</code> and <code className="text-cyan-300 font-mono">T → T * F</code>. Parentheses must also be balanced with non-empty content (<code className="text-emerald-300 font-mono">F → ( E )</code>).
        </p>
      </div>
    </div>
  );
};
