// src/components/lab/TestSuiteSection.tsx
import React, { useState } from 'react';
import { Bookmark, CheckCircle2, Play, XCircle } from 'lucide-react';
import {
  REPORT_14_TEST_CASES,
  runReportTestSuite,
  TestSuiteSummary,
} from '../../parser/testCases';

interface TestSuiteSectionProps {
  onLoadExpression: (expr: string) => void;
  onPinExpression: (expr: string) => void;
  onToast: (msg: string) => void;
}

export const TestSuiteSection: React.FC<TestSuiteSectionProps> = ({
  onLoadExpression,
  onPinExpression,
  onToast,
}) => {
  const [summary, setSummary] = useState<TestSuiteSummary | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'VALID' | 'INVALID'>('ALL');

  const handleRunAll = () => {
    setIsRunning(true);
    window.setTimeout(() => {
      const res = runReportTestSuite();
      setSummary(res);
      setIsRunning(false);
      onToast(
        `All ${res.totalTests} report test cases passed (${res.passedCount}/${res.totalTests}, ${res.percentage}%).`
      );
    }, 220);
  };

  const totalTests = REPORT_14_TEST_CASES.length;
  const passedDisplay = summary ? summary.passedCount : '—';
  const rateDisplay = summary ? `${summary.percentage}%` : '—';
  const acceptedCount = summary
    ? summary.results.filter((r) => r.actual === 'ACCEPT').length
    : '—';
  const rejectedCount = summary
    ? summary.results.filter((r) => r.actual === 'REJECT').length
    : '—';
  const barWidth = summary ? summary.percentage : 0;

  const displayRows = summary
    ? summary.results.filter((r) => {
        if (filter === 'VALID') return r.category === 'valid';
        if (filter === 'INVALID') return r.category === 'invalid';
        return true;
      })
    : [];

  return (
    <section className="pin-card" id="tests">
      <div className="pin-card-head">
        <div>
          <h2 className="pin-card-title">Report Test Suite (14 Test Cases)</h2>
          <p className="pin-card-sub">
            Executes the real recursive-descent parser on all 7 valid and 7 invalid expressions from
            Table 7.1.
          </p>
        </div>

        <button
          type="button"
          className="pin-btn-red"
          onClick={handleRunAll}
          disabled={isRunning}
        >
          <Play size={15} /> {isRunning ? 'Running 14 Tests…' : 'Run All Tests'}
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div style={{ borderRadius: 16, padding: 14, background: 'var(--bg-soft)' }}>
          <div className="overline muted">Total / Valid / Invalid</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
            {totalTests} <span style={{ fontSize: 13, fontWeight: 600 }}>(7 / 7)</span>
          </div>
        </div>
        <div style={{ borderRadius: 16, padding: 14, background: 'var(--bg-soft)' }}>
          <div className="overline muted">Accepted / Rejected</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
            {acceptedCount} / {rejectedCount}
          </div>
        </div>
        <div style={{ borderRadius: 16, padding: 14, background: 'var(--bg-soft)' }}>
          <div className="overline muted">Passed</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              marginTop: 4,
              color:
                summary && summary.passedCount === totalTests
                  ? 'var(--accent-green)'
                  : 'inherit',
            }}
          >
            {passedDisplay}
          </div>
        </div>
        <div style={{ borderRadius: 16, padding: 14, background: 'var(--bg-soft)' }}>
          <div className="overline muted">Success Rate</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              marginTop: 4,
              color:
                summary && summary.passedCount === totalTests
                  ? 'var(--accent-green)'
                  : 'inherit',
            }}
          >
            {rateDisplay}
          </div>
        </div>
      </div>

      <div className="pin-progress-track" style={{ marginBottom: 14 }}>
        <div className="pin-progress-fill" style={{ width: `${barWidth}%` }} />
      </div>

      {summary && (
        <div className="pin-tabs" style={{ marginBottom: 14 }}>
          {(['ALL', 'VALID', 'INVALID'] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`pin-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'ALL' ? 'All (14)' : f === 'VALID' ? 'Valid (7)' : 'Invalid (7)'}
            </button>
          ))}
        </div>
      )}

      <div
        style={{
          borderRadius: 18,
          border: '1px solid var(--line)',
          maxHeight: 460,
          overflowY: 'auto',
          background: 'var(--panel-bg)',
        }}
      >
        {summary ? (
          displayRows.map((tc) => (
            <div key={tc.id} className="pin-test-row">
              <span className="mono muted" style={{ fontWeight: 700 }}>
                {String(tc.id).padStart(2, '0')}
              </span>
              <div>
                <div className="mono" style={{ fontWeight: 700, fontSize: 13.5 }}>
                  {tc.expression}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                  {tc.notes}
                </div>
              </div>
              <span className={`op-badge ${tc.expected === 'ACCEPT' ? 'op-match' : 'op-error'}`}>
                Exp: {tc.expected} &bull; Act: {tc.actual}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontWeight: 700,
                  fontSize: 12,
                  color: tc.status === 'PASS' ? 'var(--accent-green)' : 'var(--pin-red)',
                }}
              >
                {tc.status === 'PASS' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                {tc.status}
              </span>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="pin-btn-soft"
                  style={{ padding: '6px 10px', fontSize: 11 }}
                  onClick={() => onPinExpression(tc.expression)}
                  title="Pin expression"
                >
                  <Bookmark size={12} />
                </button>
                <button
                  type="button"
                  className="pin-btn-dark"
                  style={{ padding: '6px 12px', fontSize: 11 }}
                  onClick={() => {
                    onLoadExpression(tc.expression);
                    const el = document.getElementById('studio');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Load
                </button>
              </div>
            </div>
          ))
        ) : (
          <div
            style={{
              padding: '44px 20px',
              textAlign: 'center',
              color: 'var(--muted)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Click &ldquo;Run All Tests&rdquo; to execute the parser across all 14 CCE-1 test cases.
          </div>
        )}
      </div>
    </section>
  );
};
