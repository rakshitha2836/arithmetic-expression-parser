// src/components/lab/FormalGrammarSection.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import {
  FIRST_FOLLOW_SETS,
  ORIGINAL_GRAMMAR_RULES,
  TRANSFORMED_GRAMMAR_RULES,
} from '../../parser/grammar';
import { ProductionRule } from '../../parser/types';

interface FormalGrammarSectionProps {
  activeRule?: string;
}

export const FormalGrammarSection: React.FC<FormalGrammarSectionProps> = ({ activeRule }) => {
  const [tab, setTab] = useState<'transformed' | 'original' | 'first-follow'>('transformed');
  const [selectedRule, setSelectedRule] = useState<ProductionRule | null>(
    TRANSFORMED_GRAMMAR_RULES[0]
  );
  const [precDemo, setPrecDemo] = useState<'precedence' | 'associativity'>('precedence');

  const isRuleActive = (rule: ProductionRule) => {
    if (!activeRule) return false;
    return activeRule.replace(/\s+/g, '') === rule.display.replace(/\s+/g, '');
  };

  return (
    <div className="pin-masonry-2">
      {/* PIN CARD: INTERACTIVE GRAMMAR EXPLORER */}
      <section className="pin-card" id="grammar">
        <div className="pin-card-head">
          <div>
            <h2 className="pin-card-title">Grammar Explorer</h2>
            <p className="pin-card-sub">
              Click any rule to inspect terminals vs non-terminals. Active step rule highlights live.
            </p>
          </div>
          <span className="op-badge op-init">
            Active: {activeRule || 'None'}
          </span>
        </div>

        <div className="pin-tabs" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={`pin-tab ${tab === 'transformed' ? 'active' : ''}`}
            onClick={() => setTab('transformed')}
          >
            Transformed LL(1)
          </button>
          <button
            type="button"
            className={`pin-tab ${tab === 'original' ? 'active' : ''}`}
            onClick={() => setTab('original')}
          >
            Original CFG
          </button>
          <button
            type="button"
            className={`pin-tab ${tab === 'first-follow' ? 'active' : ''}`}
            onClick={() => setTab('first-follow')}
          >
            FIRST &amp; FOLLOW
          </button>
        </div>

        {tab === 'transformed' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                borderRadius: 14,
                padding: '10px 14px',
                background: 'var(--bg-soft)',
                fontSize: 12.5,
                color: 'var(--muted)',
                lineHeight: 1.5,
              }}
            >
              Direct left recursion (<code>E → E + T</code>) is eliminated using helper
              non-terminals <strong>E&apos;</strong> and <strong>T&apos;</strong> with{' '}
              <strong>ε</strong> termination for top-down recursive descent.
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
                gap: 8,
              }}
            >
              {TRANSFORMED_GRAMMAR_RULES.map((rule) => {
                const active = isRuleActive(rule);
                const selected = selectedRule?.id === rule.id;
                return (
                  <motion.button
                    type="button"
                    key={rule.id}
                    animate={active ? { scale: 1.02 } : { scale: 1 }}
                    onClick={() => setSelectedRule(rule)}
                    style={{
                      textAlign: 'left',
                      padding: '11px 14px',
                      borderRadius: 16,
                      border: active
                        ? '2px solid var(--pin-red)'
                        : selected
                        ? '1.5px solid var(--cyan)'
                        : '1px solid var(--line)',
                      background: active
                        ? 'var(--pin-red-soft)'
                        : selected
                        ? 'var(--bg-soft)'
                        : 'var(--panel-bg)',
                      font: '700 12px var(--mono)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                      <span>{rule.display}</span>
                      {active && (
                        <span style={{ color: 'var(--pin-red)', fontSize: 10 }}>● LIVE</span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'original' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                borderRadius: 14,
                padding: '10px 14px',
                background: 'var(--bg-soft)',
                fontSize: 12.5,
                color: 'var(--muted)',
                lineHeight: 1.5,
              }}
            >
              Original CFG <code>G = (V, Σ, P, S)</code> encodes operator precedence and left
              associativity naturally; left recursion is removed before top-down parsing.
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
                gap: 8,
              }}
            >
              {ORIGINAL_GRAMMAR_RULES.map((rule) => {
                const selected = selectedRule?.id === rule.id;
                return (
                  <button
                    type="button"
                    key={rule.id}
                    onClick={() => setSelectedRule(rule)}
                    style={{
                      textAlign: 'left',
                      padding: '11px 14px',
                      borderRadius: 16,
                      border: selected ? '1.5px solid var(--cyan)' : '1px solid var(--line)',
                      background: selected ? 'var(--bg-soft)' : 'var(--panel-bg)',
                      font: '700 12px var(--mono)',
                    }}
                  >
                    {rule.display}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'first-follow' && (
          <div className="table-responsive" style={{ maxHeight: 330 }}>
            <table className="exec-table">
              <thead>
                <tr>
                  <th>Non-Terminal</th>
                  <th>FIRST Set</th>
                  <th>FOLLOW Set</th>
                </tr>
              </thead>
              <tbody>
                {FIRST_FOLLOW_SETS.map((row) => (
                  <tr key={row.symbol}>
                    <td>
                      <strong>{row.symbol}</strong>
                    </td>
                    <td>&#123; {row.first.join(', ')} &#125;</td>
                    <td>&#123; {row.follow.join(', ')} &#125;</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedRule && tab !== 'first-follow' && (
          <div
            style={{
              marginTop: 14,
              borderRadius: 16,
              padding: '12px 14px',
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              fontSize: 12.5,
            }}
          >
            <div className="mono" style={{ fontWeight: 700, marginBottom: 4 }}>
              {selectedRule.display}
            </div>
            <div className="muted" style={{ marginBottom: 8 }}>
              {selectedRule.description}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {selectedRule.rhs.map((sym, i) => {
                const isNT = ['E', "E'", 'T', "T'", 'F'].includes(sym);
                const isEps = sym === 'ε';
                return (
                  <span
                    key={`${sym}-${i}`}
                    className={`op-badge ${
                      isEps ? 'op-epsilon' : isNT ? 'op-enter' : 'op-match'
                    }`}
                  >
                    {sym} ({isEps ? 'Empty ε' : isNT ? 'Non-Terminal' : 'Terminal'})
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* PIN CARD: OPERATOR PRECEDENCE & ASSOCIATIVITY PYRAMID */}
      <section className="pin-card" id="precedence">
        <div className="pin-card-head">
          <div>
            <h2 className="pin-card-title">Precedence &amp; Associativity</h2>
            <p className="pin-card-sub">
              Grammar hierarchy enforces grouping order without numerical evaluation.
            </p>
          </div>
          <div className="pin-tabs">
            <button
              type="button"
              className={`pin-tab ${precDemo === 'precedence' ? 'active' : ''}`}
              onClick={() => setPrecDemo('precedence')}
            >
              a + b * 3
            </button>
            <button
              type="button"
              className={`pin-tab ${precDemo === 'associativity' ? 'active' : ''}`}
              onClick={() => setPrecDemo('associativity')}
            >
              10 - 3 - 2
            </button>
          </div>
        </div>

        {/* 3-Tier Visual Pyramid */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: '72%',
              borderRadius: 18,
              padding: '14px 16px',
              background: 'var(--pin-red)',
              color: '#FFFFFF',
              textAlign: 'center',
            }}
          >
            <div className="overline">Highest Level: Factor (F)</div>
            <div className="mono" style={{ fontSize: 15, fontWeight: 700, marginTop: 3 }}>
              ID, NUM, ( E )
            </div>
          </div>

          <ArrowDown size={16} className="muted" />

          <div
            style={{
              width: '86%',
              borderRadius: 18,
              padding: '14px 16px',
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              textAlign: 'center',
            }}
          >
            <div className="overline muted">Higher Precedence: Term (T)</div>
            <div className="mono" style={{ fontSize: 15, fontWeight: 700, marginTop: 3 }}>
              * &nbsp;and&nbsp; / &nbsp;(Left-Associative)
            </div>
          </div>

          <ArrowDown size={16} className="muted" />

          <div
            style={{
              width: '100%',
              borderRadius: 18,
              padding: '14px 16px',
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              textAlign: 'center',
            }}
          >
            <div className="overline muted">Lowest Precedence: Expression (E)</div>
            <div className="mono" style={{ fontSize: 15, fontWeight: 700, marginTop: 3 }}>
              + &nbsp;and&nbsp; - &nbsp;(Left-Associative)
            </div>
          </div>
        </div>

        {precDemo === 'precedence' ? (
          <div
            style={{
              borderRadius: 16,
              padding: 14,
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              font: '500 12.5px/1.6 var(--mono)',
            }}
          >
            <div className="overline muted" style={{ marginBottom: 4 }}>
              Precedence Demo: a + b * 3
            </div>
            <div>
              1. First: <code>b * 3</code> is grouped as one Term via <code>T → T * F</code>.
            </div>
            <div>
              2. Next: <code>a + (b * 3)</code> completes Expression <code>E → E + T</code>.
            </div>
          </div>
        ) : (
          <div
            style={{
              borderRadius: 16,
              padding: 14,
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              font: '500 12.5px/1.6 var(--mono)',
            }}
          >
            <div className="overline muted" style={{ marginBottom: 4 }}>
              Left Associativity Demo: 10 - 3 - 2
            </div>
            <div>
              1. Left recursion <code>E → E - T</code> groups leftward:
            </div>
            <div>
              2. Result:{' '}
              <strong style={{ color: 'var(--accent-green)' }}>(10 - 3) - 2</strong> (NOT{' '}
              <span style={{ textDecoration: 'line-through', color: 'var(--pin-red)' }}>
                10 - (3 - 2)
              </span>
              ).
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
