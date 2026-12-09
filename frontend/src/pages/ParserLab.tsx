// src/pages/ParserLab.tsx
import React, { useState, useEffect } from 'react';
import { ExpressionInput } from '../components/ExpressionInput';
import { ResultPanel } from '../components/ResultPanel';
import { ErrorPanel } from '../components/ErrorPanel';
import { TokenStream } from '../components/TokenStream';
import { ParserSteps } from '../components/ParserSteps';
import { ParserState } from '../components/ParserState';
import { ParseTree } from '../components/ParseTree';
import { ASTView } from '../components/ASTView';
import { GrammarExplorer } from '../components/GrammarExplorer';
import { PrecedenceVisualizer } from '../components/PrecedenceVisualizer';
import { TestCases } from '../components/TestCases';
import { parseArithmeticExpression } from '../parser/parser';
import { ParserResult, Token } from '../parser/types';
import {
  ListOrdered,
  Share2,
  BookOpen,
  Layers,
  Award,
  GitFork,
} from 'lucide-react';

interface ParserLabProps {
  expression: string;
  setExpression: (expr: string) => void;
  result: ParserResult | null;
  setResult: (res: ParserResult | null) => void;
  setStatus: (status: 'READY' | 'PARSING' | 'ACCEPTED' | 'REJECTED') => void;
  currentStepIndex: number;
  setCurrentStepIndex: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  speed: 'slow' | 'normal' | 'fast';
  setSpeed: (val: 'slow' | 'normal' | 'fast') => void;
  activeSubTab: string;
  setActiveSubTab: (tab: string) => void;
}

export const ParserLab: React.FC<ParserLabProps> = ({
  expression,
  setExpression,
  result,
  setResult,
  setStatus,
  currentStepIndex,
  setCurrentStepIndex,
  isPlaying,
  setIsPlaying,
  speed,
  setSpeed,
  activeSubTab,
  setActiveSubTab,
}) => {
  const [instantMode, setInstantMode] = useState<boolean>(false);
  const [highlightedToken, setHighlightedToken] = useState<Token | null>(null);

  const runParser = (targetExpr?: string) => {
    const exprToRun = targetExpr !== undefined ? targetExpr : expression;
    setIsPlaying(false);
    setStatus('PARSING');

    setTimeout(() => {
      const res = parseArithmeticExpression(exprToRun);
      setResult(res);
      setStatus(res.isValid ? 'ACCEPTED' : 'REJECTED');
      // Set to final step by default on full run
      if (res.steps.length > 0) {
        setCurrentStepIndex(res.steps.length - 1);
      }
    }, 50);
  };

  const startStepMode = () => {
    setIsPlaying(false);
    setStatus('PARSING');

    setTimeout(() => {
      const res = parseArithmeticExpression(expression);
      setResult(res);
      setStatus(res.isValid ? 'ACCEPTED' : 'REJECTED');
      // Set to step 0
      setCurrentStepIndex(0);
      setActiveSubTab('steps');
    }, 50);
  };

  const handleClear = () => {
    setExpression('');
    setResult(null);
    setStatus('READY');
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setHighlightedToken(null);
  };

  // Instant parsing effect
  useEffect(() => {
    if (instantMode && expression.trim()) {
      const res = parseArithmeticExpression(expression);
      setResult(res);
      setStatus(res.isValid ? 'ACCEPTED' : 'REJECTED');
      if (res.steps.length > 0) {
        setCurrentStepIndex(res.steps.length - 1);
      }
    }
  }, [expression, instantMode]);

  const currentStep = result?.steps[currentStepIndex] || null;

  const labSubTabs = [
    { id: 'steps', label: 'Step Timeline & State', icon: ListOrdered },
    { id: 'tree', label: 'Parse Tree', icon: Share2 },
    { id: 'ast', label: 'AST View', icon: GitFork },
    { id: 'grammar', label: 'Grammar Explorer', icon: BookOpen },
    { id: 'precedence', label: 'Precedence & Associativity', icon: Layers },
    { id: 'tests', label: '14 Report Test Cases', icon: Award },
  ];

  return (
    <div className="space-y-6 py-2">
      
      {/* SECTION A: Expression Input Panel */}
      <ExpressionInput
        expression={expression}
        setExpression={setExpression}
        onRunParser={() => runParser()}
        onStartStepMode={startStepMode}
        onClear={handleClear}
        instantMode={instantMode}
        setInstantMode={setInstantMode}
      />

      {/* SECTION B: Parsing Result & Error Panel */}
      {result && <ResultPanel result={result} />}
      {result && !result.isValid && <ErrorPanel result={result} />}

      {/* SECTION C: Token Stream Visualization */}
      {result && result.tokens.length > 0 && (
        <TokenStream
          tokens={result.tokens}
          currentTokenIndex={currentStep?.tokenIndex}
          onTokenClick={(tok) => setHighlightedToken(tok)}
        />
      )}

      {/* SECTION D: Tabbed Views */}
      <div className="space-y-4">
        
        {/* Navigation Tabs Header */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 pb-2 no-scrollbar text-xs font-mono">
          {labSubTabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeSubTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveSubTab(t.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content 1: Steps & State */}
        {activeSubTab === 'steps' && (
          <div className="space-y-6">
            <ParserState
              currentStep={currentStep}
              totalTokens={result?.tokens.length ? result.tokens.length - 1 : 0}
            />
            {result && (
              <ParserSteps
                steps={result.steps}
                currentStepIndex={currentStepIndex}
                setCurrentStepIndex={setCurrentStepIndex}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                speed={speed}
                setSpeed={setSpeed}
              />
            )}
          </div>
        )}

        {/* Tab Content 2: Parse Tree */}
        {activeSubTab === 'tree' && (
          <ParseTree parseTree={result?.parseTree || null} />
        )}

        {/* Tab Content 3: AST View */}
        {activeSubTab === 'ast' && (
          <ASTView ast={result?.ast || null} />
        )}

        {/* Tab Content 4: Grammar Explorer */}
        {activeSubTab === 'grammar' && (
          <GrammarExplorer activeRule={currentStep?.productionRule} />
        )}

        {/* Tab Content 5: Precedence Visualizer */}
        {activeSubTab === 'precedence' && <PrecedenceVisualizer />}

        {/* Tab Content 6: Test Cases */}
        {activeSubTab === 'tests' && (
          <TestCases
            onSelectTestCase={(expr) => {
              setExpression(expr);
              runParser(expr);
            }}
          />
        )}

      </div>

    </div>
  );
};
