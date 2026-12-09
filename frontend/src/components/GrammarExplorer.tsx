// src/components/GrammarExplorer.tsx
import React, { useState } from 'react';
import { BookOpen, Sparkles, HelpCircle, ArrowRightLeft, Table } from 'lucide-react';
import { ORIGINAL_GRAMMAR_RULES, TRANSFORMED_GRAMMAR_RULES, FIRST_FOLLOW_SETS } from '../parser/grammar';
import { ProductionRule } from '../parser/types';

interface GrammarExplorerProps {
  activeRule?: string;
}

export const GrammarExplorer: React.FC<GrammarExplorerProps> = ({ activeRule }) => {
  const [tab, setTab] = useState<'transformed' | 'original' | 'first-follow'>('transformed');
  const [selectedRule, setSelectedRule] = useState<ProductionRule | null>(null);

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
              Context-Free Grammar &amp; LL(1) Explorer
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare original left-recursive grammar rules against transformed top-down predictive rules.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setTab('transformed')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              tab === 'transformed' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Transformed LL(1)
          </button>
          <button
            onClick={() => setTab('original')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              tab === 'original' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Original CFG
          </button>
          <button
            onClick={() => setTab('first-follow')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium ${
              tab === 'first-follow' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            FIRST &amp; FOLLOW
          </button>
        </div>
      </div>

      {/* Tab 1: Transformed LL(1) Grammar */}
      {tab === 'transformed' && (
        <div className="space-y-4">
          <div className="p-3 bg-indigo-950/30 border border-indigo-500/30 rounded-xl text-xs text-indigo-200 leading-relaxed">
            <strong>Top-Down Parser Grammar:</strong> Direct left recursion was eliminated to avoid infinite recursive loops in recursive-descent parsing. Helper variables <code className="text-white font-bold">E'</code> and <code className="text-white font-bold">T'</code> handle tail chaining.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {TRANSFORMED_GRAMMAR_RULES.map((rule) => {
              const isHighlighted = activeRule && activeRule.includes(rule.display.split('→')[0].trim());

              return (
                <div
                  key={rule.id}
                  onClick={() => setSelectedRule(rule)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isHighlighted
                      ? 'bg-indigo-600/20 border-indigo-400 ring-2 ring-indigo-400/50 shadow-lg'
                      : 'bg-[#090D16] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-sm font-bold text-white tracking-wide">
                      {rule.display}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      Rule {rule.id.split('-')[1]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-normal">
                    {rule.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Original Grammar */}
      {tab === 'original' && (
        <div className="space-y-4">
          <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl text-xs text-amber-200 leading-relaxed">
            <strong>Original Left-Recursive CFG:</strong> The left-recursive form naturally represents left-associativity (<code className="text-white font-bold">10 - 3 - 2</code> groups as <code className="text-white font-bold">(10 - 3) - 2</code>). It is well-suited for bottom-up LR parsers, but must be transformed for top-down recursive descent.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {ORIGINAL_GRAMMAR_RULES.map((rule) => (
              <div
                key={rule.id}
                onClick={() => setSelectedRule(rule)}
                className="p-3 rounded-xl bg-[#090D16] border border-slate-800 hover:border-slate-700 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-sm font-bold text-amber-300 tracking-wide">
                    {rule.display}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                    Rule {rule.id.split('-')[1]}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: FIRST and FOLLOW Sets Table */}
      {tab === 'first-follow' && (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="bg-[#0C121E] border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-4 font-bold text-white">Non-Terminal</th>
                  <th className="py-2.5 px-4 font-bold text-cyan-400">FIRST Set</th>
                  <th className="py-2.5 px-4 font-bold text-emerald-400">FOLLOW Set</th>
                  <th className="py-2.5 px-4 font-bold text-slate-400">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {FIRST_FOLLOW_SETS.map((set) => (
                  <tr key={set.symbol} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-indigo-400 text-sm">{set.symbol}</td>
                    <td className="py-2.5 px-4 text-cyan-300 font-bold">
                      {'{ ' + set.first.join(', ') + ' }'}
                    </td>
                    <td className="py-2.5 px-4 text-emerald-300 font-bold">
                      {'{ ' + set.follow.join(', ') + ' }'}
                    </td>
                    <td className="py-2.5 px-4 text-slate-400">{set.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-400">
            <strong>LL(1) Determinism Condition:</strong> For each non-terminal, the alternative FIRST sets are disjoint, and whenever ε is in FIRST, FIRST &cap; FOLLOW = &empty;. Hence, the parser chooses rules without backtracking looking ahead only 1 token.
          </div>
        </div>
      )}

      {/* Selected Rule Explanation Drawer */}
      {selectedRule && (
        <div className="p-4 rounded-xl bg-slate-900 border border-indigo-500/40 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm font-bold text-indigo-300">
              {selectedRule.display}
            </span>
            <button onClick={() => setSelectedRule(null)} className="text-slate-500 hover:text-slate-300 font-mono">
              [close]
            </button>
          </div>
          <p className="text-slate-300 font-mono">{selectedRule.description}</p>
        </div>
      )}
    </div>
  );
};
