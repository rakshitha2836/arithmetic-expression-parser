// src/components/lab/HeroSection.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Bookmark, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onLaunchSimulator: () => void;
  onSelectExpression: (expr: string) => void;
  pinnedExpressions: string[];
  onRemovePin: (expr: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchSimulator,
  onSelectExpression,
  pinnedExpressions,
  onRemovePin,
}) => {
  return (
    <section id="home" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Pinterest Hero Pinboard Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="pin-card"
        style={{
          background:
            'linear-gradient(135deg, var(--panel-bg) 0%, var(--bg-soft) 100%)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="op-badge op-error">NCET CSE • 24CST53 CCE-1</span>
            <span className="op-badge op-init">Syntax Recognition Only</span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(28px, 3.6vw, 44px)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
            }}
          >
            Context-Free Grammar
            <br />
            <span style={{ color: 'var(--pin-red)' }}>Arithmetic Expression Parser</span>
          </h1>

          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15, lineHeight: 1.6 }}>
            Pin, test, and step through arithmetic expressions in a visual compiler pinboard.
            Explore lexical tokenization, LL(1) recursive-descent states, dynamic parse trees,
            operator precedence, left associativity, and all 14 CCE-1 report test cases.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            <button type="button" className="pin-btn-red" onClick={onLaunchSimulator}>
              Launch Simulation <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="pin-btn-soft"
              onClick={() => onSelectExpression('a + b * 3')}
            >
              <Sparkles size={15} /> Try: a + b * 3
            </button>
            <a href="#tests" className="pin-btn-soft">
              Run 14 Report Tests
            </a>
          </div>
        </div>

        {/* Summary Pin Metrics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 12,
          }}
        >
          <div
            style={{
              borderRadius: 20,
              padding: 18,
              background: 'var(--panel-bg)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="overline muted">GRAMMAR LEVELS</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>E → T → F</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
              3 non-terminals (5 in LL(1))
            </div>
          </div>

          <div
            style={{
              borderRadius: 20,
              padding: 18,
              background: 'var(--panel-bg)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="overline muted">OPERATORS &amp; TOKENS</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>8 Symbols</div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
              ID, NUM, +, -, *, /, (, )
            </div>
          </div>

          <div
            style={{
              borderRadius: 20,
              padding: 18,
              background: 'var(--panel-bg)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="overline muted">PARSER ENGINE</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>LL(1)</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
              1-token lookahead, zero backtracking
            </div>
          </div>

          <div
            style={{
              borderRadius: 20,
              padding: 18,
              background: 'var(--panel-bg)',
              border: '1px solid var(--line)',
            }}
          >
            <div className="overline muted">VERIFICATION SUITE</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6, color: 'var(--accent-green)' }}>
              14 / 14
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
              7 Valid + 7 Syntax Error Cases
            </div>
          </div>
        </div>
      </motion.div>

      {/* Pinterest Saved / Pinned Expressions Board */}
      <div className="saved-pins-strip">
        <span
          className="overline"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: 'var(--pin-red)',
            marginRight: 6,
          }}
        >
          <Bookmark size={14} /> PINNED EXPRESSIONS BOARD:
        </span>

        {pinnedExpressions.map((expr) => (
          <div key={expr} className="saved-pin-chip">
            <button
              type="button"
              onClick={() => onSelectExpression(expr)}
              style={{
                border: 'none',
                background: 'transparent',
                padding: 0,
                fontWeight: 700,
              }}
              title={`Load "${expr}" into parser`}
            >
              {expr}
            </button>
            {pinnedExpressions.length > 1 && (
              <button
                type="button"
                onClick={() => onRemovePin(expr)}
                title="Remove pin"
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--muted)',
                  padding: '0 2px',
                  fontSize: 13,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
