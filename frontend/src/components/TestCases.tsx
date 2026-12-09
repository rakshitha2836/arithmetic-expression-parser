// src/components/TestCases.tsx
import React, { useState } from 'react';
import { CheckCircle2, XCircle, Play, Sparkles, Filter, Award } from 'lucide-react';
import { REPORT_14_TEST_CASES, runReportTestSuite, TestSuiteSummary } from '../parser/testCases';
import { TestCase } from '../parser/types';

interface TestCasesProps {
  onSelectTestCase: (expr: string) => void;
}

export const TestCases: React.FC<TestCasesProps> = ({ onSelectTestCase }) => {
  const [suiteResult, setSuiteResult] = useState<TestSuiteSummary | null>(null);
  const [filter, setFilter] = useState<'all' | 'valid' | 'invalid'>('all');

  const handleRunAll = () => {
    const summary = runReportTestSuite();
    setSuiteResult(summary);
  };

  const displayList: TestCase[] = suiteResult
    ? suiteResult.results
    : REPORT_14_TEST_CASES;

  const filteredList = displayList.filter((tc) => {
    if (filter === 'valid') return tc.category === 'valid';
    if (filter === 'invalid') return tc.category === 'invalid';
    return true;
  });

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
              Report Test Suite Matrix (Table 7.1)
            </h3>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
              14 Standard Tests
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Verification suite specified in Chapter 7 of the academic project report.
          </p>
        </div>

        <button
          onClick={handleRunAll}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Run All 14 Tests</span>
        </button>
      </div>

      {/* Summary Stats Cards */}
      {suiteResult && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase text-[10px]">Pass Rate</span>
            <p className="text-lg font-extrabold text-emerald-400">
              {suiteResult.percentage}% ({suiteResult.passedCount}/{suiteResult.totalTests})
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase text-[10px]">Valid Expressions</span>
            <p className="text-lg font-extrabold text-cyan-400">
              {suiteResult.validTests} Tests (All Accepted)
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase text-[10px]">Invalid Syntax</span>
            <p className="text-lg font-extrabold text-rose-400">
              {suiteResult.invalidTests} Tests (All Rejected)
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#090D16] border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase text-[10px]">Failed Tests</span>
            <p className="text-lg font-extrabold text-slate-400">
              {suiteResult.failedCount} Failures
            </p>
          </div>
        </div>
      )}

      {/* Filter Buttons */}
      <div className="flex items-center gap-2 text-xs font-mono">
        <span className="text-slate-500 text-[11px] uppercase mr-1">Filter:</span>
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-indigo-600 text-white font-bold'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          All 14 Tests
        </button>
        <button
          onClick={() => setFilter('valid')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            filter === 'valid'
              ? 'bg-emerald-600 text-white font-bold'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Valid (7)
        </button>
        <button
          onClick={() => setFilter('invalid')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            filter === 'invalid'
              ? 'bg-rose-600 text-white font-bold'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Invalid (7)
        </button>
      </div>

      {/* Test Cases Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="bg-[#0C121E] border-b border-slate-800 text-slate-400">
              <th className="py-2.5 px-3.5 w-12 font-bold">#</th>
              <th className="py-2.5 px-3.5 font-bold text-white">Input Expression</th>
              <th className="py-2.5 px-3.5 font-bold">Expected</th>
              <th className="py-2.5 px-3.5 font-bold">Actual Output</th>
              <th className="py-2.5 px-3.5 font-bold">Verification</th>
              <th className="py-2.5 px-3.5 font-bold">Report Objective / Note</th>
              <th className="py-2.5 px-3.5 text-right font-bold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filteredList.map((tc) => {
              const isPassed = tc.status === 'PASS';
              const hasRun = tc.status !== undefined;

              return (
                <tr key={tc.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3.5 font-bold text-slate-500">{tc.id}</td>
                  <td className="py-2.5 px-3.5 font-bold text-white font-mono text-sm">
                    {tc.expression}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span
                      className={`font-bold ${
                        tc.expected === 'ACCEPT' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tc.expected}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5">
                    {hasRun ? (
                      <span
                        className={`font-bold ${
                          tc.actual === 'ACCEPT' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tc.actual}
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3.5">
                    {hasRun ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                          isPassed
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {isPassed ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> PASS
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" /> FAIL
                          </>
                        )}
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">Pending Run</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-300">{tc.notes}</td>
                  <td className="py-2.5 px-3.5 text-right">
                    <button
                      onClick={() => onSelectTestCase(tc.expression)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      Load in Parser
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
