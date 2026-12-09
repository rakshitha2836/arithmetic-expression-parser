// src/components/Header.tsx
import React from 'react';
import { Play, RotateCcw, CheckCircle2, XCircle, Clock, BookOpen, Layers } from 'lucide-react';

interface HeaderProps {
  status: 'READY' | 'PARSING' | 'ACCEPTED' | 'REJECTED';
  onQuickPreset: (expr: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  apiConnected?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ status, onQuickPreset, activeTab, setActiveTab, apiConnected }) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'ACCEPTED':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm shadow-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            ACCEPTED
          </span>
        );
      case 'REJECTED':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 shadow-sm shadow-rose-500/20">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            REJECTED
          </span>
        );
      case 'PARSING':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Clock className="w-3 h-3 animate-spin text-indigo-400" />
            PARSING
          </span>
        );
      case 'READY':
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            READY
          </span>
        );
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'parser', label: 'Live Parser' },
    { id: 'step-simulation', label: 'Step Simulation' },
    { id: 'parse-tree', label: 'Parse Tree & AST' },
    { id: 'grammar', label: 'Grammar Explorer' },
    { id: 'precedence', label: 'Precedence' },
    { id: 'tests', label: 'Test Cases (14)' },
    { id: 'about', label: 'About Project' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0F19]/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Brand Bar */}
        <div className="h-16 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-cyan-500 to-emerald-400 p-0.5 shadow-md shadow-indigo-500/20">
              <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center font-bold text-indigo-400 text-lg">
                CFG
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg tracking-tight text-white flex items-center gap-1.5">
                  CFG PARSER LAB
                </h1>
                {getStatusBadge()}
                {apiConnected && (
                  <span className="hidden lg:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-cyan-950/40 text-cyan-400 border border-cyan-800/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                    API: ONLINE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-medium hidden sm:block">
                Interactive Context-Free Grammar Simulation • NCET CSE 24CST53
              </p>
            </div>
          </div>

          {/* Quick Presets Dropdown & Action */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
              <span className="px-2 text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Samples:</span>
              <button
                onClick={() => onQuickPreset('a + b * 3')}
                className="px-2.5 py-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors font-mono"
              >
                a+b*3
              </button>
              <button
                onClick={() => onQuickPreset('(a + 2) / b')}
                className="px-2.5 py-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors font-mono"
              >
                (a+2)/b
              </button>
              <button
                onClick={() => onQuickPreset('10 - 3 - 2')}
                className="px-2.5 py-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors font-mono"
              >
                10-3-2
              </button>
              <button
                onClick={() => onQuickPreset('a + * b')}
                className="px-2.5 py-1 rounded-lg hover:bg-rose-500/20 text-rose-300 transition-colors font-mono"
              >
                a+*b
              </button>
            </div>
          </div>

        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-800/60 py-1.5 no-scrollbar text-xs">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                activeTab === item.id
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

      </div>
    </header>
  );
};
