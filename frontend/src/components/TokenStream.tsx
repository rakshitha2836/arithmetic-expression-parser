// src/components/TokenStream.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Tag, Sparkles, CheckCircle2 } from 'lucide-react';
import { Token } from '../parser/types';

interface TokenStreamProps {
  tokens: Token[];
  currentTokenIndex?: number;
  onTokenClick?: (token: Token) => void;
}

export const TokenStream: React.FC<TokenStreamProps> = ({
  tokens,
  currentTokenIndex,
  onTokenClick,
}) => {
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);

  if (!tokens || tokens.length === 0) {
    return null;
  }

  const getTokenColor = (type: string) => {
    switch (type) {
      case 'ID':
        return 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 shadow-cyan-500/10';
      case 'NUM':
        return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10';
      case 'PLUS':
      case 'MINUS':
      case 'MUL':
      case 'DIV':
        return 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-amber-500/10';
      case 'LPAREN':
      case 'RPAREN':
        return 'bg-purple-500/15 border-purple-500/40 text-purple-300 shadow-purple-500/10';
      case 'EOF':
      default:
        return 'bg-slate-700/20 border-slate-600/40 text-slate-400';
    }
  };

  const getTokenBadge = (type: string) => {
    switch (type) {
      case 'ID':
        return 'text-cyan-400';
      case 'NUM':
        return 'text-emerald-400';
      case 'PLUS':
      case 'MINUS':
      case 'MUL':
      case 'DIV':
        return 'text-amber-400';
      case 'LPAREN':
      case 'RPAREN':
        return 'text-purple-400';
      default:
        return 'text-slate-500';
    }
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
            Lexical Token Stream ($\Sigma^*$)
          </h3>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
            {tokens.length - 1} Tokens
          </span>
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono">
          <span className="flex items-center gap-1 text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span> ID
          </span>
          <span className="flex items-center gap-1 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span> NUM
          </span>
          <span className="flex items-center gap-1 text-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span> Operators
          </span>
          <span className="flex items-center gap-1 text-purple-300">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span> Parentheses
          </span>
        </div>
      </div>

      {/* Visual Token Stream Cards */}
      <div className="flex items-center gap-2.5 overflow-x-auto p-2 pb-3 no-scrollbar min-h-[72px]">
        {tokens.map((token, idx) => {
          const isActive = currentTokenIndex === idx;
          const isPassed = currentTokenIndex !== undefined && idx < currentTokenIndex;

          return (
            <motion.div
              key={`${token.value}-${token.position}-${idx}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              onClick={() => {
                setSelectedToken(token);
                if (onTokenClick) onTokenClick(token);
              }}
              className={`relative px-3.5 py-2 rounded-xl border text-xs font-mono font-bold flex flex-col items-center justify-center min-w-[56px] cursor-pointer transition-all ${getTokenColor(
                token.type
              )} ${
                isActive
                  ? 'ring-2 ring-indigo-400 scale-105 shadow-lg shadow-indigo-500/20'
                  : 'hover:scale-102 hover:border-slate-500'
              } ${isPassed ? 'opacity-70' : ''}`}
            >
              {isPassed && (
                <CheckCircle2 className="w-3 h-3 text-emerald-400 absolute -top-1.5 -right-1.5 bg-[#0F172A] rounded-full" />
              )}
              <span className="text-sm font-extrabold">{token.value}</span>
              <span className={`text-[10px] font-normal uppercase ${getTokenBadge(token.type)}`}>
                {token.type}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Selected Token Details Info */}
      {selectedToken && (
        <div className="text-xs font-mono bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-slate-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Selected Lexeme:</span>
            <span className="font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
              {selectedToken.value}
            </span>
            <span className="text-slate-400 ml-2">Type:</span>
            <span className={`font-bold ${getTokenBadge(selectedToken.type)}`}>
              {selectedToken.type}
            </span>
            <span className="text-slate-400 ml-2">Position:</span>
            <span className="text-slate-200">Index {selectedToken.position}</span>
          </div>
          <button
            onClick={() => setSelectedToken(null)}
            className="text-slate-500 hover:text-slate-300 text-[11px]"
          >
            [close]
          </button>
        </div>
      )}
    </div>
  );
};
