// src/App.tsx
import React, { useEffect, useRef, useState } from 'react';
import { SiteHeader, HeaderStatus } from './components/lab/SiteHeader';
import { HeroSection } from './components/lab/HeroSection';
import { IdeaSection } from './components/lab/IdeaSection';
import { LiveLab } from './components/lab/LiveLab';
import { FormalGrammarSection } from './components/lab/FormalGrammarSection';
import { TestSuiteSection } from './components/lab/TestSuiteSection';
import { TheorySection } from './components/lab/TheorySection';
import { SiteFooter } from './components/lab/SiteFooter';
import { parseArithmeticExpression } from './parser/parser';
import { ParserResult } from './parser/types';

type FeedCategory = 'all' | 'parser' | 'grammar' | 'tests' | 'about';

export function App() {
  const [theme, setTheme] = useState<'ivory' | 'dark'>(() => {
    try {
      return (localStorage.getItem('cfgparserlab-theme') as 'ivory' | 'dark') || 'ivory';
    } catch {
      return 'ivory';
    }
  });

  const [expression, setExpression] = useState<string>('a + b * 3');
  const [result, setResult] = useState<ParserResult | null>(() =>
    parseArithmeticExpression('a + b * 3')
  );
  const [stepIndex, setStepIndex] = useState<number>(() => {
    const initial = parseArithmeticExpression('a + b * 3');
    return Math.max(0, initial.steps.length - 1);
  });
  const [outputView, setOutputView] = useState<'automaton' | 'tree'>('automaton');
  const [headerStatus, setHeaderStatus] = useState<HeaderStatus>(() => {
    const initial = parseArithmeticExpression('a + b * 3');
    return initial.isValid ? 'ACCEPTED' : 'REJECTED';
  });
  const [activeNav, setActiveNav] = useState<string>('home');
  const [categoryFilter, setCategoryFilter] = useState<FeedCategory>('all');
  const [pinnedExpressions, setPinnedExpressions] = useState<string[]>(() => [
    'a + b * 3',
    '(a + 2) / b',
    '10 - 3 - 2',
    '(7 - 2) * (x + 1)',
    'a + * b',
  ]);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : '');
    try {
      localStorage.setItem('cfgparserlab-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'ivory' ? 'dark' : 'ivory';
      showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} Pinboard theme.`);
      return next;
    });
  };

  const handleLoadExpression = (expr: string, jumpToEnd = false) => {
    setExpression(expr);
    const res = parseArithmeticExpression(expr);
    setResult(res);
    setStepIndex(jumpToEnd ? Math.max(0, res.steps.length - 1) : 0);
    setHeaderStatus(res.isValid ? 'ACCEPTED' : 'REJECTED');
    setCategoryFilter('all');
    showToast(`Loaded "${expr}" into the live parser.`);
  };

  const handleQuickSearchParse = (expr: string) => {
    const trimmed = expr.trim() || 'a + b * 3';
    handleLoadExpression(trimmed, true);
    setActiveNav('studio');
    const el = document.getElementById('studio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePinExpression = (expr: string) => {
    const trimmed = expr.trim();
    if (!trimmed) return;
    if (pinnedExpressions.includes(trimmed)) {
      showToast(`"${trimmed}" is already on your pinboard.`);
      return;
    }
    setPinnedExpressions((prev) => [trimmed, ...prev]);
    showToast(`Pinned "${trimmed}" to your Expressions Board.`);
  };

  const handleRemovePin = (expr: string) => {
    setPinnedExpressions((prev) => prev.filter((item) => item !== expr));
    showToast(`Removed pin "${expr}".`);
  };

  const handleJumpSection = (sectionId: string, subView?: 'automaton' | 'tree') => {
    setCategoryFilter('all');
    setActiveNav(subView === 'tree' ? 'tree' : sectionId);
    if (subView) {
      setOutputView(subView);
    }
  };

  const activeRule = result?.steps[stepIndex]?.productionRule;

  return (
    <>
      <SiteHeader
        theme={theme}
        toggleTheme={toggleTheme}
        status={headerStatus}
        searchValue={expression}
        onQuickParse={handleQuickSearchParse}
        activeNav={activeNav}
        onJumpSection={handleJumpSection}
      />

      {/* Pinterest Category Filter Pill Bar */}
      <div className="pin-category-bar" role="tablist" aria-label="Pinboard sections">
        {(
          [
            { id: 'all', label: 'All Pins' },
            { id: 'parser', label: 'Live Parser & Trees' },
            { id: 'grammar', label: 'Grammar & Precedence' },
            { id: 'tests', label: '14 Report Tests' },
            { id: 'about', label: 'About & Scope' },
          ] as const
        ).map((cat) => (
          <button
            type="button"
            key={cat.id}
            role="tab"
            aria-selected={categoryFilter === cat.id}
            className={`pin-cat-pill ${categoryFilter === cat.id ? 'active' : ''}`}
            onClick={() => setCategoryFilter(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <main className="pin-workspace">
        {categoryFilter === 'all' && (
          <>
            <HeroSection
              onLaunchSimulator={() => {
                setActiveNav('studio');
                const el = document.getElementById('studio');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onSelectExpression={(expr) => {
                handleLoadExpression(expr, false);
                const el = document.getElementById('studio');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              pinnedExpressions={pinnedExpressions}
              onRemovePin={handleRemovePin}
            />
            <IdeaSection />
          </>
        )}

        {(categoryFilter === 'all' || categoryFilter === 'parser') && (
          <LiveLab
            onToast={showToast}
            expression={expression}
            setExpression={setExpression}
            result={result}
            setResult={setResult}
            stepIndex={stepIndex}
            setStepIndex={setStepIndex}
            outputView={outputView}
            setOutputView={setOutputView}
            onStatusChange={setHeaderStatus}
            onPinExpression={handlePinExpression}
            pinnedExpressions={pinnedExpressions}
          />
        )}

        {(categoryFilter === 'all' || categoryFilter === 'grammar') && (
          <FormalGrammarSection activeRule={activeRule} />
        )}

        {(categoryFilter === 'all' || categoryFilter === 'tests') && (
          <TestSuiteSection
            onLoadExpression={(expr) => handleLoadExpression(expr, false)}
            onPinExpression={handlePinExpression}
            onToast={showToast}
          />
        )}

        {(categoryFilter === 'all' || categoryFilter === 'about') && <TheorySection />}
      </main>

      <SiteFooter />

      {toast && (
        <div className="pin-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
