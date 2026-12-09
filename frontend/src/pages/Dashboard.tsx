// src/pages/Dashboard.tsx
import React from 'react';
import {
  Sparkles,
  Terminal,
  BookOpen,
  Award,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Layers,
  Code2,
} from 'lucide-react';

interface DashboardProps {
  onStartSimulation: () => void;
  onSelectSample: (expr: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onStartSimulation, onSelectSample }) => {
  return (
    <div className="space-y-8 py-2">
      
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950/60 via-[#0F172A] to-slate-900 border border-slate-800 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              VTU Autonomous • CCE-1
            </span>
            <span className="text-xs font-mono text-slate-400">
              Department of Computer Science &amp; Engineering
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Context-Free Grammar <br />
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Arithmetic Expression Parser
            </span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            An interactive educational compiler-design simulation demonstrating how formal production rules, operator precedence, left associativity, and bracket grouping validate arithmetic expressions through deterministic recursive-descent syntax recognition.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onStartSimulation}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <span>Launch Parser Simulation</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onSelectSample('a + b * 3')}
              className="px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-200 border border-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              Try: a + b * 3
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-indigo-400">
            <Layers className="w-5 h-5" />
            <span className="text-[11px] font-mono uppercase font-bold text-slate-500">Grammar Levels</span>
          </div>
          <div className="text-2xl font-extrabold text-white">3 Levels</div>
          <p className="text-xs text-slate-400">
            Expression (E) &rarr; Term (T) &rarr; Factor (F)
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-cyan-400">
            <Code2 className="w-5 h-5" />
            <span className="text-[11px] font-mono uppercase font-bold text-slate-500">Terminals (Σ)</span>
          </div>
          <div className="text-2xl font-extrabold text-white">8 Symbols</div>
          <p className="text-xs text-slate-400">
            ID, NUM, +, -, *, /, (, )
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-emerald-400">
            <Award className="w-5 h-5" />
            <span className="text-[11px] font-mono uppercase font-bold text-slate-500">Standard Tests</span>
          </div>
          <div className="text-2xl font-extrabold text-white">14 Test Cases</div>
          <p className="text-xs text-slate-400">
            7 Valid + 7 Invalid (100% Pass)
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-amber-400">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[11px] font-mono uppercase font-bold text-slate-500">Engine Type</span>
          </div>
          <div className="text-2xl font-extrabold text-white">LL(1) Parser</div>
          <p className="text-xs text-slate-400">
            Recursive Descent (No Left Recursion)
          </p>
        </div>
      </div>

      {/* Summary Columns: Grammar & Key Precedence */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Original CFG Rules Card */}
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              Context-Free Grammar $G = (V, \Sigma, P, S)$
            </h3>
            <span className="text-xs font-mono text-indigo-400">Original Rules</span>
          </div>

          <div className="space-y-2 text-xs font-mono bg-[#090D16] p-4 rounded-xl border border-slate-800/80">
            <div className="p-2 rounded bg-indigo-950/40 border border-indigo-500/20 text-indigo-300 font-bold">
              E &rarr; E + T | E - T | T
            </div>
            <div className="p-2 rounded bg-cyan-950/40 border border-cyan-500/20 text-cyan-300 font-bold">
              T &rarr; T * F | T / F | F
            </div>
            <div className="p-2 rounded bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 font-bold">
              F &rarr; ( E ) | ID | NUM
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            E handles addition and subtraction; T handles multiplication and division; F handles operands and parentheses. Multiplication and division are grouped inside terms before addition or subtraction joins them.
          </p>
        </div>

        {/* Precedence Hierarchy Card */}
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Precedence &amp; Left Associativity
            </h3>
            <span className="text-xs font-mono text-amber-400">BODMAS Hierarchy</span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 flex items-center justify-between">
              <span className="font-bold text-indigo-300">Level 1: Expression (E)</span>
              <span className="font-mono text-slate-300">+, - (Lowest precedence)</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 flex items-center justify-between">
              <span className="font-bold text-cyan-300">Level 2: Term (T)</span>
              <span className="font-mono text-slate-300">*, / (Higher precedence)</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-between">
              <span className="font-bold text-emerald-300">Level 3: Factor (F)</span>
              <span className="font-mono text-slate-300">ID, NUM, ( E ) (Highest precedence)</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            All binary operators are strictly left-associative. For example, <code className="text-white font-mono">10 - 3 - 2</code> groups as <code className="text-emerald-400 font-mono">(10 - 3) - 2</code>.
          </p>
        </div>

      </div>

      {/* Academic Credits Strip */}
      <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 text-xs font-mono text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <span className="text-white font-bold block mb-0.5">Nagarjuna College of Engineering and Technology (NCET)</span>
          <span>Under the Guidance of: Dr. Gopinath A R (Professor &amp; Head, Dept. of CSE)</span>
        </div>
        <div className="text-slate-300 font-semibold sm:text-right">
          Rafsha SM • Rajeshwari • Rakshitha • Rashid Bhat
        </div>
      </div>

    </div>
  );
};
