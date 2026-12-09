// src/components/lab/StackVisualizer.tsx
import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { ParserStep } from '../../parser/types';

interface StackVisualizerProps {
  stack: string[];
  currentStep: ParserStep | null;
  peakDepth: number;
}

const SYMBOL_DESCRIPTIONS: Record<string, string> = {
  Z0: 'Bottom marker ($)',
  E: 'Expression (+, -)',
  "E'": 'Expression tail',
  T: 'Term (*, /)',
  "T'": 'Term tail',
  F: 'Factor (ID | NUM | (E))',
  ')': 'Closing parenthesis match',
};

export const StackVisualizer: React.FC<StackVisualizerProps> = ({
  stack,
  currentStep,
  peakDepth,
}) => {
  const frames = stack && stack.length > 0 ? stack : ['Z0'];
  const activeCount = Math.max(0, frames.filter((s) => s !== 'Z0').length);

  return (
    <div className="stack-visual-panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <span className="overline muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Layers size={13} /> LL(1) PREDICTIVE STACK
        </span>
        <span className="op-badge op-epsilon">
          DEPTH: {activeCount} (PEAK: {peakDepth})
        </span>
      </div>

      <div className="stack-container" role="region" aria-label="LL(1) Stack Visualization">
        {frames.map((sym, idx) => {
          const isTop = idx === 0;
          const isBottom = sym === 'Z0';
          const desc = SYMBOL_DESCRIPTIONS[sym] || `Expected '${sym}'`;

          return (
            <div
              key={`${sym}-${idx}-${frames.length}`}
              className={`stack-frame ${isTop ? 'top-frame' : ''} ${isBottom ? 'bottom-frame' : ''}`}
            >
              <div>
                <span style={{ color: isTop && !isBottom ? 'var(--pin-red)' : 'inherit' }}>
                  {isBottom ? 'Z0 (BOTTOM)' : sym}
                </span>
                <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500, marginLeft: 8 }}>
                  {desc}
                </span>
              </div>

              {isTop && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 10,
                    color: 'var(--pin-red)',
                    fontWeight: 700,
                  }}
                >
                  <ArrowRight size={13} /> TOP
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 8,
          font: '600 11px var(--mono)',
          color: 'var(--muted)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span>
          ACTION: <strong style={{ color: 'var(--ink)' }}>{currentStep?.operationLabel || 'READY'}</strong>
        </span>
        <span>
          REMAINING: <strong style={{ color: 'var(--ink)' }}>{currentStep?.remainingInput || '$'}</strong>
        </span>
      </div>
    </div>
  );
};
