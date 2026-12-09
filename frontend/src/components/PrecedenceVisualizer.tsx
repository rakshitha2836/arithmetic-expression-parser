// src/components/PrecedenceVisualizer.tsx
import React, { useState } from 'react';
import { ArrowDown, Layers, HelpCircle, CheckCircle2, ChevronRight } from 'lucide-react';

export const PrecedenceVisualizer: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<'precedence' | 'associativity'>('precedence');

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xl">
      <div className="border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
            Operator Precedence &amp; Associativity Hierarchy (Figure 5.1 &amp; Table 5.2)
          </h3>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          How the 3-level grammar grammar ($E \to T \to F$) naturally enforces BODMAS precedence rules without numerical evaluation.
        </p>
      </div>

      {/* Visual Hierarchy Pyramid */}
      <div className="space-y-3">
        {/* Level 1: Expression */}
        <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase">
                Level 1: Expression (E)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                Lowest Precedence
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Binary Operators: <strong className="text-white font-mono text-sm">+</strong> (Addition) and <strong className="text-white font-mono text-sm">-</strong> (Subtraction)
            </p>
          </div>
          <div className="text-xs font-mono text-indigo-300 bg-indigo-900/40 px-3 py-1.5 rounded-lg border border-indigo-500/20">
            Associativity: <strong className="text-white">Left-to-Right</strong>
          </div>
        </div>

        {/* Down Arrow Indicator */}
        <div className="flex justify-center text-slate-500">
          <ArrowDown className="w-5 h-5 animate-bounce text-slate-400" />
        </div>

        {/* Level 2: Term */}
        <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Level 2: Term (T)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                Higher Precedence
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Binary Operators: <strong className="text-white font-mono text-sm">*</strong> (Multiplication) and <strong className="text-white font-mono text-sm">/</strong> (Division)
            </p>
          </div>
          <div className="text-xs font-mono text-cyan-300 bg-cyan-900/40 px-3 py-1.5 rounded-lg border border-cyan-500/20">
            Associativity: <strong className="text-white">Left-to-Right</strong>
          </div>
        </div>

        {/* Down Arrow Indicator */}
        <div className="flex justify-center text-slate-500">
          <ArrowDown className="w-5 h-5 animate-bounce text-slate-400" />
        </div>

        {/* Level 3: Factor */}
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
                Level 3: Factor (F)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                Highest Precedence
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Operands &amp; Brackets: <strong className="text-white font-mono">ID</strong>, <strong className="text-white font-mono">NUM</strong>, and grouped nested expressions <strong className="text-white font-mono">( E )</strong>
            </p>
          </div>
          <div className="text-xs font-mono text-emerald-300 bg-emerald-900/40 px-3 py-1.5 rounded-lg border border-emerald-500/20">
            Atomic Unit / Scope Reset
          </div>
        </div>
      </div>

      {/* Interactive Walkthrough Demonstrations */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono uppercase font-bold text-slate-400">Interactive Walkthrough:</span>
          <button
            onClick={() => setActiveDemo('precedence')}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors ${
              activeDemo === 'precedence'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Example 1: a + b * 3
          </button>
          <button
            onClick={() => setActiveDemo('associativity')}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors ${
              activeDemo === 'associativity'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Example 2: 10 - 3 - 2
          </button>
        </div>

        {activeDemo === 'precedence' && (
          <div className="p-4 rounded-xl bg-[#090D16] border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">Expression:</span>
              <span className="px-2.5 py-1 rounded bg-slate-800 text-amber-300 font-bold">
                a + b * 3
              </span>
            </div>
            <div className="space-y-2 text-slate-300">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2">
                <span className="font-bold text-indigo-400">Step 1:</span>
                <span>Term <code className="text-cyan-300 font-bold">T → T * F</code> groups <code className="text-white font-bold">b * 3</code> together tightly first because multiplication has higher precedence than addition.</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2">
                <span className="font-bold text-indigo-400">Step 2:</span>
                <span>Expression <code className="text-indigo-300 font-bold">E → E + T</code> joins the left operand <code className="text-white font-bold">a</code> with the evaluated term <code className="text-white font-bold">(b * 3)</code>, yielding <code className="text-emerald-300 font-bold">a + (b * 3)</code>.</span>
              </div>
            </div>
          </div>
        )}

        {activeDemo === 'associativity' && (
          <div className="p-4 rounded-xl bg-[#090D16] border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">Expression:</span>
              <span className="px-2.5 py-1 rounded bg-slate-800 text-amber-300 font-bold">
                10 - 3 - 2
              </span>
            </div>
            <div className="space-y-2 text-slate-300">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2">
                <span className="font-bold text-indigo-400">Rule:</span>
                <span>Left recursion <code className="text-indigo-300 font-bold">E → E - T</code> forces the parse tree to group leftward.</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2">
                <span className="font-bold text-indigo-400">Grouping:</span>
                <span>Syntactically structured as <code className="text-emerald-300 font-bold">(10 - 3) - 2</code>, NOT <code className="text-rose-400 line-through">10 - (3 - 2)</code>. Left associativity is preserved!</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
