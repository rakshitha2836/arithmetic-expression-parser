// src/components/ParserState.tsx
import React from 'react';
import { Activity, Terminal, Cpu, Database, Compass, Layers } from 'lucide-react';
import { ParserStep } from '../parser/types';

interface ParserStateProps {
  currentStep: ParserStep | null;
  totalTokens: number;
}

export const ParserState: React.FC<ParserStateProps> = ({ currentStep, totalTokens }) => {
  if (!currentStep) return null;

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
            Live Parser State Machine
          </h3>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${
            currentStep.status === 'ACCEPTED'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : currentStep.status === 'REJECTED'
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
              : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
          }`}
        >
          STATUS: {currentStep.status}
        </span>
      </div>

      {/* Grid of State Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
        <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold text-[10px] block">Current Function</span>
          <p className="text-sm font-bold text-indigo-400 truncate">
            {currentStep.functionName}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold text-[10px] block">Non-Terminal</span>
          <p className="text-sm font-bold text-cyan-400 truncate">
            {currentStep.nonTerminal}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold text-[10px] block">Lookahead Token</span>
          <p className="text-sm font-bold text-amber-300 truncate">
            {currentStep.currentToken ? `${currentStep.currentToken.type}(${currentStep.currentToken.value})` : '$'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold text-[10px] block">Token Position</span>
          <p className="text-sm font-bold text-white truncate">
            {currentStep.tokenIndex} / {totalTokens}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold text-[10px] block">Remaining Input</span>
          <p className="text-sm font-bold text-slate-300 truncate font-mono">
            {currentStep.remainingInput}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
          <span className="text-slate-500 uppercase font-semibold text-[10px] block">Current Rule</span>
          <p className="text-sm font-bold text-emerald-400 truncate">
            {currentStep.productionRule || 'ε'}
          </p>
        </div>
      </div>

      {/* Visual Call Stack */}
      {currentStep.callStack && currentStep.callStack.length > 0 && (
        <div className="p-3 bg-[#090D16] rounded-xl border border-slate-800 space-y-1.5">
          <span className="text-[11px] font-mono uppercase font-bold text-slate-500 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Recursive Function Call Stack:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            {currentStep.callStack.map((func, i) => (
              <React.Fragment key={`${func}-${i}`}>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-950/60 text-indigo-300 border border-indigo-500/30 font-semibold">
                  {func}
                </span>
                {i < currentStep.callStack.length - 1 && (
                  <span className="text-slate-600 font-bold">&rarr;</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
