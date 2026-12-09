// src/components/ExpressionInput.tsx
import React, { useState } from 'react';
import { Play, Sparkles, RotateCcw, Footprints, Zap } from 'lucide-react';

interface ExpressionInputProps {
  expression: string;
  setExpression: (expr: string) => void;
  onRunParser: () => void;
  onStartStepMode: () => void;
  onClear: () => void;
  instantMode: boolean;
  setInstantMode: (val: boolean) => void;
}

export const ExpressionInput: React.FC<ExpressionInputProps> = ({
  expression,
  setExpression,
  onRunParser,
  onStartStepMode,
  onClear,
  instantMode,
  setInstantMode,
}) => {
  const quickExamples = [
    { label: 'a + b', expr: 'a + b', desc: 'Simple addition' },
    { label: 'a + b * 3', expr: 'a + b * 3', desc: 'Precedence demo (* before +)' },
    { label: '(a + 2) / b', expr: '(a + 2) / b', desc: 'Parentheses override precedence' },
    { label: '10 - 3 - 2', expr: '10 - 3 - 2', desc: 'Left associativity ((10-3)-2)' },
    { label: '(7 - 2) * (x + 1)', expr: '(7 - 2) * (x + 1)', desc: 'Nested grouped expressions' },
    { label: '((a))', expr: '((a))', desc: 'Nested brackets' },
  ];

  const errorPresets = [
    { label: 'a + * b', expr: 'a + * b', desc: 'Missing operand between operators' },
    { label: '(a + b', expr: '(a + b', desc: 'Unbalanced opening parenthesis' },
    { label: 'a b', expr: 'a b', desc: 'Missing operator between identifiers' },
    { label: 'a / / b', expr: 'a / / b', desc: 'Consecutive division operators' },
    { label: 'a $ b', expr: 'a $ b', desc: 'Illegal character ($ not in Sigma)' },
    { label: '()', expr: '()', desc: 'Empty parenthesis without factor' },
  ];

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      
      {/* Top Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label htmlFor="exprInput" className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <span>Expression Input ($w \in \Sigma^*$)</span>
          </label>
          <p className="text-xs text-slate-400">
            Terminals supported: ID, NUM, +, -, *, /, (, )
          </p>
        </div>

        {/* Instant Mode Toggle */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={instantMode}
              onChange={(e) => setInstantMode(e.target.checked)}
              className="sr-only"
            />
            <div className={`w-9 h-5 rounded-full transition-colors relative ${instantMode ? 'bg-indigo-600' : 'bg-slate-700'}`}>
              <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-transform ${instantMode ? 'translate-x-4' : 'translate-x-1'}`}></div>
            </div>
            <span className="text-xs font-medium text-slate-300 flex items-center gap-1">
              <Zap className={`w-3.5 h-3.5 ${instantMode ? 'text-amber-400' : 'text-slate-500'}`} />
              Instant Parsing
            </span>
          </label>
        </div>
      </div>

      {/* Main Input Textbox */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 font-mono text-sm">
          &gt;
        </span>
        <input
          id="exprInput"
          type="text"
          value={expression}
          onChange={(e) => {
            setExpression(e.target.value);
            if (instantMode) {
              // instant parser will be triggered by useEffect in parent
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onRunParser();
          }}
          placeholder="Enter an arithmetic expression, e.g. a + b * 3"
          className="w-full pl-9 pr-24 py-3.5 bg-[#090D16] border border-slate-700/80 rounded-xl font-mono text-base text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
        />
        {expression && (
          <button
            onClick={onClear}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-mono text-slate-400 hover:text-white transition-colors"
          >
            [clear]
          </button>
        )}
      </div>

      {/* Buttons Action Bar */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          onClick={onRunParser}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Run Parser</span>
        </button>

        <button
          onClick={onStartStepMode}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
        >
          <Footprints className="w-4 h-4 text-cyan-400" />
          <span>Step-by-Step Mode</span>
        </button>

        <button
          onClick={onClear}
          className="px-3.5 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700/60 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        {/* Dropdown Preset Selector */}
        <div className="ml-auto flex items-center gap-2">
          <select
            onChange={(e) => {
              if (e.target.value) {
                setExpression(e.target.value);
              }
            }}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">-- Choose Sample Preset --</option>
            <optgroup label="Valid Expressions">
              {quickExamples.map((ex) => (
                <option key={ex.expr} value={ex.expr}>
                  {ex.expr} ({ex.desc})
                </option>
              ))}
            </optgroup>
            <optgroup label="Invalid Expressions (Syntax Errors)">
              {errorPresets.map((ex) => (
                <option key={ex.expr} value={ex.expr}>
                  {ex.expr} ({ex.desc})
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {/* Quick Example Chips */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-emerald-400 text-[11px] uppercase tracking-wider mr-1">
            Valid Cases:
          </span>
          {quickExamples.map((ex) => (
            <button
              key={ex.expr}
              onClick={() => setExpression(ex.expr)}
              title={ex.desc}
              className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-emerald-500/10 hover:border-emerald-500/40 border border-slate-700 text-xs font-mono text-slate-300 hover:text-emerald-300 transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-rose-400 text-[11px] uppercase tracking-wider mr-1">
            Error Cases:
          </span>
          {errorPresets.map((ex) => (
            <button
              key={ex.expr}
              onClick={() => setExpression(ex.expr)}
              title={ex.desc}
              className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-rose-500/10 hover:border-rose-500/40 border border-slate-700 text-xs font-mono text-slate-300 hover:text-rose-300 transition-colors"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
