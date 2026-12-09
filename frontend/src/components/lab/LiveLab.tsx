// src/components/lab/LiveLab.tsx
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Copy,
  Footprints,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { parseArithmeticExpression } from '../../parser/parser';
import { ParserResult, Token } from '../../parser/types';
import { ParserStateGraph } from './ParserStateGraph';
import { StackVisualizer } from './StackVisualizer';
import { ParseTreeLabView } from './ParseTreeLabView';

interface LiveLabProps {
  onToast: (msg: string) => void;
  expression: string;
  setExpression: (expr: string) => void;
  result: ParserResult | null;
  setResult: (res: ParserResult | null) => void;
  stepIndex: number;
  setStepIndex: React.Dispatch<React.SetStateAction<number>>;
  outputView: 'automaton' | 'tree';
  setOutputView: (view: 'automaton' | 'tree') => void;
  onStatusChange: (status: 'READY' | 'PARSING' | 'ACCEPTED' | 'REJECTED') => void;
  onPinExpression: (expr: string) => void;
  pinnedExpressions: string[];
}

const PRESETS = {
  precedence: { label: 'Precedence: a + b * 3', expr: 'a + b * 3', group: 'valid' },
  parentheses: { label: 'Parentheses: (a + 2) / b', expr: '(a + 2) / b', group: 'valid' },
  associativity: { label: 'Left Associativity: 10 - 3 - 2', expr: '10 - 3 - 2', group: 'valid' },
  nested: { label: 'Nested Expressions: (7 - 2) * (x + 1)', expr: '(7 - 2) * (x + 1)', group: 'valid' },
  simple: { label: 'Valid Expression: a + b', expr: 'a + b', group: 'valid' },
  doubleParen: { label: 'Nested Brackets: ((a))', expr: '((a))', group: 'valid' },
  missingOpnd: { label: 'Missing Operand: a + * b', expr: 'a + * b', group: 'invalid' },
  missingParen: { label: 'Missing Parenthesis: (a + b', expr: '(a + b', group: 'invalid' },
  extraToken: { label: 'Extra Token: a b', expr: 'a b', group: 'invalid' },
  consecDiv: { label: 'Consecutive Operators: a / / b', expr: 'a / / b', group: 'invalid' },
  trailingOp: { label: 'Trailing Operator: a +', expr: 'a +', group: 'invalid' },
  illegalChar: { label: 'Illegal Character: a $ b', expr: 'a $ b', group: 'invalid' },
  emptyParens: { label: 'Empty Parentheses: ()', expr: '()', group: 'invalid' },
} as const;

type SpeedOption = 'slow' | 'normal' | 'fast';
const SPEED_MS: Record<SpeedOption, number> = {
  slow: 1200,
  normal: 650,
  fast: 250,
};

export const LiveLab: React.FC<LiveLabProps> = ({
  onToast,
  expression,
  setExpression,
  result,
  setResult,
  stepIndex,
  setStepIndex,
  outputView,
  setOutputView,
  onStatusChange,
  onPinExpression,
  pinnedExpressions,
}) => {
  const [instantMode, setInstantMode] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<SpeedOption>('normal');
  const [treeSubMode, setTreeSubMode] = useState<'ll1' | 'cfg' | 'ast' | 'derivation'>('ll1');
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);

  const timerRef = useRef<number | null>(null);

  const stopPlayback = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  const executeParse = (targetExpr: string, jumpToEnd: boolean) => {
    stopPlayback();
    setSelectedToken(null);
    onStatusChange('PARSING');
    const res = parseArithmeticExpression(targetExpr);
    setResult(res);
    setStepIndex(jumpToEnd ? Math.max(0, res.steps.length - 1) : 0);
    onStatusChange(res.isValid ? 'ACCEPTED' : 'REJECTED');
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const startPlayback = (startSpeed: SpeedOption = speed) => {
    if (!result || result.steps.length === 0) return;
    stopPlayback();
    setIsPlaying(true);

    if (stepIndex >= result.steps.length - 1) {
      setStepIndex(0);
    }

    timerRef.current = window.setInterval(() => {
      setStepIndex((prev) => {
        if (!result || prev >= result.steps.length - 1) {
          stopPlayback();
          return prev;
        }
        const next = prev + 1;
        const nextStep = result.steps[next];
        if (nextStep && (nextStep.status === 'ACCEPTED' || nextStep.status === 'REJECTED')) {
          stopPlayback();
        }
        return next;
      });
    }, SPEED_MS[startSpeed]);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback(speed);
    }
  };

  const handleSpeedChange = (newSpeed: SpeedOption) => {
    setSpeed(newSpeed);
    if (isPlaying) {
      startPlayback(newSpeed);
    }
  };

  const handleClear = () => {
    stopPlayback();
    setExpression('');
    setResult(null);
    setStepIndex(0);
    setSelectedToken(null);
    onStatusChange('READY');
  };

  const handlePresetSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value as keyof typeof PRESETS;
    if (!key || !PRESETS[key]) return;
    const chosen = PRESETS[key];
    setExpression(chosen.expr);
    executeParse(chosen.expr, false);
    onToast(`Loaded: ${chosen.label}`);
  };

  const handleCopyReport = () => {
    if (!result) return;
    const lines = [
      'CFG PARSER LAB — SYNTAX RECOGNITION REPORT',
      '==========================================',
      `Input Expression : ${result.rawInput}`,
      `Status           : ${result.status}`,
      `Outcome          : ${result.explanation}`,
      `Tokens Scanned   : ${Math.max(0, result.tokens.length - 1)}`,
      `Max Stack Depth  : ${result.maxStackDepth}`,
      `Total Trace Steps: ${result.steps.length}`,
      '',
      'STEP-BY-STEP PARSER TRACE:',
      '--------------------------',
    ];
    result.steps.forEach((st) => {
      lines.push(
        `Step ${String(st.stepNumber).padStart(2, '0')} [${st.functionName}] | Lookahead: ${
          st.currentToken?.value || '$'
        } | ${st.operationLabel} | Rule: ${st.productionRule || '—'} | Stack: [${st.stackAfter.join(', ')}]`
      );
    });
    navigator.clipboard.writeText(lines.join('\n'));
    onToast('Parser execution report copied to clipboard.');
  };

  const currentStep = result?.steps[stepIndex] || null;
  const totalSteps = result?.steps.length ?? 0;
  const progressPct = totalSteps > 0 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 0;
  const lineCount = Math.max(1, expression.split('\n').length);
  const isAtEnd = result ? stepIndex >= result.steps.length - 1 : true;
  const tokenCount = result ? Math.max(0, result.tokens.length - 1) : 0;
  const isPinned = pinnedExpressions.includes(expression.trim());

  const getTokenStyle = (type: string) => {
    switch (type) {
      case 'ID':
        return { background: 'rgba(6, 182, 212, 0.14)', borderColor: '#06b6d4' };
      case 'NUM':
        return { background: 'rgba(16, 185, 129, 0.14)', borderColor: '#10b981' };
      case 'PLUS':
      case 'MINUS':
      case 'MUL':
      case 'DIV':
        return { background: 'rgba(245, 158, 11, 0.16)', borderColor: '#f59e0b' };
      case 'LPAREN':
      case 'RPAREN':
        return { background: 'rgba(139, 92, 246, 0.16)', borderColor: '#8b5cf6' };
      case 'EOF':
      default:
        return { background: 'var(--panel-alt)', borderColor: 'var(--line)' };
    }
  };

  const errPos = result?.errorPosition ?? 0;
  const errBefore = expression.slice(0, errPos);
  const errChar = expression[errPos] ?? ' ';
  const errAfter = expression.slice(errPos + 1);

  const getOpBadgeClass = (op: string) => {
    switch (op) {
      case 'INIT':
        return 'op-init';
      case 'ENTER':
        return 'op-enter';
      case 'MATCH':
        return 'op-match';
      case 'EPSILON':
        return 'op-epsilon';
      case 'ACCEPT':
        return 'op-accept';
      case 'ERROR':
      default:
        return 'op-error';
    }
  };

  return (
    <section id="studio" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="pin-studio-grid">
        {/* LEFT PIN CARD: EXPRESSION INPUT, TOKEN STREAM & VERDICT */}
        <div className="pin-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="pin-card-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="pin-card-title">Live Expression Parser</h2>
              <p className="pin-card-sub">
                Tokenize and validate arithmetic syntax over Σ = &#123;ID, NUM, +, -, *, /, (, )&#125;.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className={isPinned ? 'pin-btn-dark' : 'pin-btn-soft'}
                style={{ padding: '8px 14px', fontSize: 12 }}
                onClick={() => expression.trim() && onPinExpression(expression.trim())}
                disabled={!expression.trim()}
              >
                <Bookmark size={14} /> {isPinned ? 'Pinned' : 'Pin'}
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <input
                type="checkbox"
                checked={instantMode}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setInstantMode(checked);
                  if (checked && expression.trim()) {
                    executeParse(expression, true);
                  }
                }}
              />
              <Zap size={14} style={{ color: instantMode ? 'var(--pin-red)' : 'var(--muted)' }} />
              Instant Parsing
            </label>

            <span className="mono muted" style={{ fontSize: 11 }}>
              {expression.length} chars &bull; {tokenCount} tokens
            </span>
          </div>

          <div className="pin-editor-box">
            <div className="pin-editor-lines" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              id="exprEditor"
              className="pin-editor-textarea"
              rows={2}
              spellCheck={false}
              value={expression}
              onChange={(e) => {
                const val = e.target.value;
                setExpression(val);
                setSelectedToken(null);
                if (instantMode) {
                  if (val.trim()) {
                    executeParse(val, true);
                  } else {
                    setResult(null);
                    onStatusChange('READY');
                  }
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  executeParse(expression, true);
                }
              }}
              placeholder="Enter an arithmetic expression, e.g. a + b * 3"
            />
          </div>

          {/* Highlighted Token Location Strip */}
          {selectedToken && selectedToken.type !== 'EOF' && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 16,
                border: '1px solid var(--line)',
                background: 'var(--bg-soft)',
                font: '600 12px var(--mono)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <span className="muted" style={{ marginRight: 8 }}>
                  Located:
                </span>
                <span>{expression.slice(0, selectedToken.position)}</span>
                <mark
                  style={{
                    background: 'var(--pin-red)',
                    color: '#FFFFFF',
                    borderRadius: 6,
                    padding: '1px 5px',
                  }}
                >
                  {expression.slice(
                    selectedToken.position,
                    selectedToken.position + selectedToken.length
                  )}
                </mark>
                <span>{expression.slice(selectedToken.position + selectedToken.length)}</span>
                <span className="muted" style={{ marginLeft: 8, fontSize: 11 }}>
                  (pos {selectedToken.position})
                </span>
              </div>
              <button
                type="button"
                className="pin-btn-soft"
                style={{ padding: '4px 10px', fontSize: 11 }}
                onClick={() => setSelectedToken(null)}
              >
                Clear highlight
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="pin-btn-red"
              onClick={() => executeParse(expression, true)}
            >
              <Play size={15} /> Run Parser
            </button>

            <button
              type="button"
              className="pin-btn-dark"
              onClick={() => executeParse(expression, false)}
            >
              <Footprints size={15} /> Step-by-Step Mode
            </button>

            <button type="button" className="pin-btn-soft" onClick={handleClear}>
              <Trash2 size={14} /> Clear
            </button>
          </div>

          {/* Sample Dropdown */}
          <select
            onChange={handlePresetSelect}
            defaultValue=""
            aria-label="Sample expressions dropdown"
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 9999,
              border: '1px solid var(--line)',
              background: 'var(--bg-soft)',
              font: '600 12px var(--sans)',
            }}
          >
            <option value="" disabled>
              Choose a sample preset (Precedence, Parentheses, Errors)…
            </option>
            <optgroup label="Valid Expressions">
              {Object.entries(PRESETS)
                .filter(([, v]) => v.group === 'valid')
                .map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Invalid Expressions (Error Simulation)">
              {Object.entries(PRESETS)
                .filter(([, v]) => v.group === 'invalid')
                .map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
            </optgroup>
          </select>

          {/* Quick Example Pills */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: 12,
              borderRadius: 16,
              background: 'var(--bg-soft)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="overline" style={{ color: 'var(--accent-green)', marginRight: 4 }}>
                Valid:
              </span>
              {['a + b', 'a + b * 3', '(a + 2) / b', '10 - 3 - 2', '(7 - 2) * (x + 1)', '((a))'].map(
                (sample) => (
                  <button
                    key={sample}
                    type="button"
                    className="pin-btn-soft mono"
                    style={{
                      padding: '5px 10px',
                      fontSize: 11,
                      background: 'var(--panel-bg)',
                      border: '1px solid var(--line)',
                    }}
                    onClick={() => {
                      setExpression(sample);
                      executeParse(sample, false);
                    }}
                  >
                    {sample}
                  </button>
                )
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="overline" style={{ color: 'var(--pin-red)', marginRight: 4 }}>
                Error:
              </span>
              {['a + * b', '(a + b', 'a b', 'a / / b', 'a $ b', '()'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  className="pin-btn-soft mono"
                  style={{
                    padding: '5px 10px',
                    fontSize: 11,
                    background: 'var(--panel-bg)',
                    border: '1px solid var(--line)',
                  }}
                  onClick={() => {
                    setExpression(sample);
                    executeParse(sample, false);
                  }}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Color-Coded Animated Token Stream */}
          {result && result.tokens.length > 0 && (
            <div
              style={{
                borderRadius: 18,
                padding: 14,
                border: '1px solid var(--line)',
                background: 'var(--bg-soft)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <span className="overline muted">Token Stream (Click to locate)</span>
                <span className="mono muted" style={{ fontSize: 11 }}>
                  {tokenCount} tokens + EOF
                </span>
              </div>

              <div className="pin-token-row">
                {result.tokens.map((tok, idx) => {
                  const activeIdx = currentStep?.tokenIndex ?? -1;
                  const isActive = idx === activeIdx;
                  const isConsumed = idx < activeIdx;
                  const tokLabel = tok.type === 'EOF' ? 'END' : tok.type;

                  return (
                    <motion.button
                      type="button"
                      key={`${tok.value}-${tok.position}-${idx}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18, delay: Math.min(0.35, idx * 0.04) }}
                      onClick={() => setSelectedToken(tok)}
                      style={getTokenStyle(tok.type)}
                      className={`pin-token-card ${isActive ? 'active' : ''} ${
                        isConsumed ? 'consumed' : ''
                      }`}
                    >
                      <span style={{ fontWeight: 700, fontSize: 13 }}>
                        {tok.type === 'EOF' ? 'EOF' : tok.value}
                      </span>
                      <span style={{ fontSize: 9.5, color: 'var(--muted)' }}>{tokLabel}</span>
                    </motion.button>
                  );
                })}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginTop: 6,
                  font: '600 10.5px var(--mono)',
                  color: 'var(--muted)',
                }}
              >
                <span>
                  <strong style={{ color: '#06b6d4' }}>●</strong> ID
                </span>
                <span>
                  <strong style={{ color: '#10b981' }}>●</strong> NUM
                </span>
                <span>
                  <strong style={{ color: '#f59e0b' }}>●</strong> OPS
                </span>
                <span>
                  <strong style={{ color: '#8b5cf6' }}>●</strong> PARENS
                </span>
                <span>● EOF</span>
              </div>
            </div>
          )}

          {/* Parsing Result & Error Simulation Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={result ? `${result.status}-${result.rawInput}` : 'ready'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`pin-result-card ${
                result ? (result.isValid ? 'accepted' : 'rejected') : ''
              }`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                {result ? (
                  result.isValid ? (
                    <CheckCircle2 size={26} style={{ color: 'var(--accent-green)' }} />
                  ) : (
                    <XCircle size={26} style={{ color: 'var(--pin-red)' }} />
                  )
                ) : null}
                <div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: result
                        ? result.isValid
                          ? 'var(--accent-green)'
                          : 'var(--pin-red)'
                        : 'var(--ink)',
                    }}
                  >
                    {result ? (result.isValid ? '✓ ACCEPTED' : '✕ REJECTED') : 'READY'}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {result
                      ? result.isValid
                        ? 'Expression belongs to the grammar.'
                        : 'Expression does not belong to the grammar.'
                      : 'Enter an arithmetic expression and run the parser.'}
                  </div>
                </div>
              </div>

              {result && (
                <p style={{ margin: '8px 0 12px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.55 }}>
                  {result.explanation}
                </p>
              )}

              {result && !result.isValid && (
                <div
                  style={{
                    borderRadius: 16,
                    padding: 14,
                    background: 'var(--panel-bg)',
                    border: '1px solid var(--line)',
                    font: '600 12px var(--mono)',
                    marginBottom: 12,
                  }}
                >
                  {result.tokenStatuses.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                      {result.tokenStatuses.map((ts, i) => (
                        <span
                          key={`${ts.token.value}-${i}`}
                          className={`op-badge ${
                            ts.status === 'ACCEPTED'
                              ? 'op-match'
                              : ts.status === 'ERROR'
                              ? 'op-error'
                              : 'op-epsilon'
                          }`}
                        >
                          {ts.token.value} →{' '}
                          {ts.status === 'ACCEPTED'
                            ? 'Accepted'
                            : ts.status === 'ERROR'
                            ? 'Error'
                            : 'Unscanned'}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ whiteSpace: 'pre', overflowX: 'auto' }}>
                    <span>{errBefore}</span>
                    <span
                      style={{
                        background: 'var(--pin-red)',
                        color: '#fff',
                        borderRadius: 4,
                        padding: '0 4px',
                      }}
                    >
                      {errChar === ' ' ? '␣' : errChar}
                    </span>
                    <span>{errAfter}</span>
                  </div>
                  <div
                    style={{
                      color: 'var(--pin-red)',
                      whiteSpace: 'pre',
                      marginBottom: 10,
                    }}
                  >
                    {' '.repeat(Math.max(0, errBefore.length))}▲ Error at position {errPos}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                      gap: 8,
                      fontSize: 11,
                    }}
                  >
                    <div
                      style={{
                        borderRadius: 12,
                        padding: '8px 10px',
                        background: 'var(--bg-soft)',
                      }}
                    >
                      <div className="overline muted">Expected</div>
                      <strong>{result.expectedTokens?.join(', ') || 'ID, NUM, ('}</strong>
                    </div>
                    <div
                      style={{
                        borderRadius: 12,
                        padding: '8px 10px',
                        background: 'var(--bg-soft)',
                      }}
                    >
                      <div className="overline muted">Actual Token</div>
                      <strong style={{ color: 'var(--pin-red)' }}>
                        {result.actualToken || 'EOF ($)'}
                      </strong>
                    </div>
                    <div
                      style={{
                        borderRadius: 12,
                        padding: '8px 10px',
                        background: 'var(--bg-soft)',
                      }}
                    >
                      <div className="overline muted">Parser Function</div>
                      <strong>{result.errorFunction || 'parse()'}</strong>
                    </div>
                  </div>

                  {result.ruleViolated && (
                    <div
                      style={{
                        marginTop: 8,
                        fontSize: 11,
                        color: 'var(--muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <AlertTriangle size={13} style={{ color: 'var(--pin-red)', flexShrink: 0 }} />
                      <span>
                        <strong>Rule Violated:</strong> {result.ruleViolated}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <span className="op-badge op-epsilon">Grammar: LL(1)</span>
                <span className="op-badge op-epsilon">Tokens: {tokenCount}</span>
                <span className="op-badge op-epsilon">Max Stack: {result?.maxStackDepth ?? 0}</span>
                <span className="op-badge op-epsilon">Steps: {totalSteps}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RIGHT PIN CARD: STEP-BY-STEP SIMULATOR, STATE GRAPH, STACK & PARSE TREE */}
        <div
          id="step-panel"
          className="pin-card"
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div className="pin-card-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="pin-card-title">Step Simulation &amp; Parse Tree</h2>
              <p className="pin-card-sub">
                Step {totalSteps > 0 ? String(stepIndex + 1).padStart(2, '0') : '00'} of{' '}
                {String(totalSteps).padStart(2, '0')} &bull; Progress: {progressPct}%
              </p>
            </div>

            <div className="pin-tabs">
              <button
                type="button"
                className={`pin-tab ${outputView === 'automaton' ? 'active' : ''}`}
                onClick={() => setOutputView('automaton')}
              >
                State &amp; Stack
              </button>
              <button
                type="button"
                className={`pin-tab ${outputView === 'tree' ? 'active' : ''}`}
                onClick={() => setOutputView('tree')}
              >
                Parse Tree &amp; AST
              </button>
            </div>
          </div>

          <div className="pin-progress-track">
            <div className="pin-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          {outputView === 'automaton' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <ParserStateGraph
                currentState={currentStep?.toState || 'q0'}
                currentStep={currentStep}
              />
              <StackVisualizer
                stack={currentStep?.stackAfter || ['Z0']}
                currentStep={currentStep}
                peakDepth={result?.maxStackDepth || 0}
              />
            </div>
          ) : (
            <ParseTreeLabView
              ll1Tree={result?.ll1Tree || null}
              cfgTree={result?.parseTree || null}
              ast={result?.ast || null}
              derivation={result?.derivation || []}
              mode={treeSubMode}
              setMode={setTreeSubMode}
              activeTreeNodeId={currentStep?.activeTreeNodeId}
            />
          )}

          {/* Playback Controls */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <button
              type="button"
              className="pin-btn-soft"
              onClick={() => {
                stopPlayback();
                setStepIndex((s) => Math.max(0, s - 1));
              }}
              disabled={stepIndex === 0 || totalSteps === 0}
            >
              <SkipBack size={14} /> Prev
            </button>

            <button
              type="button"
              className="pin-btn-red"
              onClick={togglePlay}
              disabled={!result || totalSteps === 0}
            >
              {isPlaying ? (
                <>
                  <Pause size={14} /> Pause
                </>
              ) : (
                <>
                  <Play size={14} /> Play
                </>
              )}
            </button>

            <button
              type="button"
              className="pin-btn-soft"
              onClick={() => {
                stopPlayback();
                if (result) {
                  setStepIndex((s) => Math.min(result.steps.length - 1, s + 1));
                }
              }}
              disabled={!result || isAtEnd}
            >
              Next <SkipForward size={14} />
            </button>

            <button
              type="button"
              className="pin-btn-soft"
              onClick={() => {
                stopPlayback();
                setStepIndex(0);
              }}
              disabled={stepIndex === 0 || totalSteps === 0}
            >
              <RotateCcw size={14} /> Restart
            </button>

            <select
              value={speed}
              onChange={(e) => handleSpeedChange(e.target.value as SpeedOption)}
              aria-label="Simulation speed"
              style={{
                marginLeft: 'auto',
                padding: '9px 14px',
                borderRadius: 9999,
                border: '1px solid var(--line)',
                background: 'var(--bg-soft)',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <option value="slow">Speed: Slow</option>
              <option value="normal">Speed: Normal</option>
              <option value="fast">Speed: Fast</option>
            </select>
          </div>

          {/* Live State Telemetry */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 10,
            }}
          >
            {[
              { label: 'Current Function', val: currentStep?.functionName || 'parse()' },
              { label: 'Non-Terminal', val: currentStep?.nonTerminal || 'E' },
              {
                label: 'Current Token',
                val: currentStep?.currentToken
                  ? `${currentStep.currentToken.type}(${currentStep.currentToken.value})`
                  : '$',
              },
              {
                label: 'Token Position',
                val: currentStep ? `${currentStep.tokenIndex} / ${tokenCount}` : '0 / 0',
              },
              { label: 'Remaining Input', val: currentStep?.remainingInput || '$' },
              {
                label: 'Rule / Status',
                val: currentStep?.productionRule || currentStep?.status || 'READY',
              },
            ].map((cell) => (
              <div
                key={cell.label}
                style={{
                  borderRadius: 16,
                  padding: '10px 12px',
                  background: 'var(--bg-soft)',
                  border: '1px solid var(--line)',
                }}
              >
                <div className="overline muted">{cell.label}</div>
                <div className="mono" style={{ fontSize: 12, fontWeight: 700, marginTop: 3 }}>
                  {cell.val}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              borderRadius: 16,
              padding: '12px 14px',
              background: 'var(--bg-soft)',
              border: '1px solid var(--line)',
              fontSize: 12.5,
              lineHeight: 1.55,
            }}
          >
            <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
              <strong>Sentential Form:</strong> {currentStep?.sententialForm || 'E'}
            </div>
            <div style={{ marginTop: 4, fontWeight: 600 }}>
              {currentStep?.explanation || 'Click Run Parser or Step-by-Step Mode to begin.'}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <a href="#tests" className="pin-btn-soft">
              View 14 Report Tests
            </a>
            <button
              type="button"
              className="pin-btn-soft"
              onClick={handleCopyReport}
              disabled={!result}
            >
              <Copy size={14} /> Copy Trace Report
            </button>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH STEP EXECUTION LOG PIN CARD */}
      <div className="pin-card">
        <div className="pin-card-head">
          <div>
            <h3 className="pin-card-title">Step-by-Step Parser Execution Log</h3>
            <p className="pin-card-sub">
              Click any step row to jump the simulator, state graph, stack, and active grammar rule.
            </p>
          </div>
          <span className="op-badge op-epsilon">{totalSteps} steps logged</span>
        </div>

        <div className="table-responsive">
          <table className="exec-table">
            <thead>
              <tr>
                <th style={{ width: 52 }}>Step</th>
                <th>Function</th>
                <th>Lookahead</th>
                <th>Stack Before</th>
                <th style={{ width: 160 }}>Operation</th>
                <th>Stack After</th>
                <th>Rule / Explanation</th>
              </tr>
            </thead>
            <tbody>
              {result?.steps.map((st, idx) => {
                const isCurrent = idx === stepIndex;
                return (
                  <tr
                    key={st.stepNumber}
                    className={isCurrent ? 'active-step-row' : ''}
                    onClick={() => {
                      stopPlayback();
                      setStepIndex(idx);
                    }}
                  >
                    <td>{String(st.stepNumber).padStart(2, '0')}</td>
                    <td>{st.functionName}</td>
                    <td>
                      <strong>
                        {st.currentToken
                          ? `${st.currentToken.value} (${st.currentToken.type})`
                          : '$'}
                      </strong>
                    </td>
                    <td className="muted">[{st.stackBefore.join(', ')}]</td>
                    <td>
                      <span className={`op-badge ${getOpBadgeClass(st.operation)}`}>
                        {st.operationLabel}
                      </span>
                    </td>
                    <td>
                      <strong>[{st.stackAfter.join(', ')}]</strong>
                    </td>
                    <td className="muted" style={{ fontSize: 11 }}>
                      {st.productionRule ? (
                        <strong style={{ color: 'var(--ink)', marginRight: 6 }}>
                          [{st.productionRule}]
                        </strong>
                      ) : null}
                      {st.explanation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
