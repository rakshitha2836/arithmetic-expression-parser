// src/pages/About.tsx
import React from 'react';
import { BookOpen, CheckCircle2, XCircle, Code2, Layers, Award, UserCheck } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="space-y-8 py-2 max-w-5xl mx-auto">
      
      {/* Page Title Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            Course: 24CST53
          </span>
          <span className="text-xs font-mono text-slate-400">
            Complex Engineering Problem (CCE-1)
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Development of a Context-Free Grammar for an Arithmetic Expression Parser
        </h2>

        <p className="text-sm text-slate-300 leading-relaxed">
          Nagarjuna College of Engineering and Technology (An Autonomous College under VTU, Belagavi, Accredited by NAAC with &ldquo;A&rdquo; Grade), Bengaluru &mdash; Department of Computer Science and Engineering.
        </p>
      </div>

      {/* Team & Guide Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
        <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-[11px]">
            <UserCheck className="w-4 h-4" />
            Project Guide
          </div>
          <p className="text-base font-extrabold text-white">Dr. GOPINATH A R</p>
          <p className="text-slate-400">Professor &amp; Head, Dept. of CSE</p>
          <p className="text-slate-500">Nagarjuna College of Engineering and Technology</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase text-[11px]">
            <Award className="w-4 h-4" />
            Submitted By (CSE 2026-2027)
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-200">
            <div>
              <p className="font-bold text-white">Rafsha SM</p>
              <p className="text-slate-400 text-[11px]">1NC24CS170</p>
            </div>
            <div>
              <p className="font-bold text-white">Rajeshwari</p>
              <p className="text-slate-400 text-[11px]">1NC24CS171</p>
            </div>
            <div>
              <p className="font-bold text-white">Rakshitha</p>
              <p className="text-slate-400 text-[11px]">1NC24CS172</p>
            </div>
            <div>
              <p className="font-bold text-white">Rashid Bhat</p>
              <p className="text-slate-400 text-[11px]">1NC24CS174</p>
            </div>
          </div>
        </div>
      </div>

      {/* Project Objective & Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-3">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Project Objective &amp; In-Scope Features
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            To develop a formal Context-Free Grammar for a simplified arithmetic language and implement a deterministic recursive-descent parser that verifies whether an input expression adheres to formal syntax rules.
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
            <li>Identifiers: Begins with letter, followed by letters or digits (e.g. <code>a</code>, <code>total</code>, <code>x2</code>).</li>
            <li>Non-negative integer constants (e.g. <code>0</code>, <code>7</code>, <code>125</code>).</li>
            <li>Four binary operators: <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code>.</li>
            <li>Parentheses: Arbitrarily nested sub-expressions <code>( E )</code>.</li>
            <li>Operator precedence &amp; left associativity.</li>
            <li>Syntax recognition &amp; comprehensive error detection.</li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-3">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-400" />
            Out of Scope (Explicit Boundaries)
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Per Chapter 1.4 of the CCE-1 specification, this parser is intentionally a syntax recognizer rather than an evaluation calculator:
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside font-mono">
            <li>Actual numerical evaluation (no calculator answer)</li>
            <li>Unary operators (such as -a or +5)</li>
            <li>Decimal / floating-point values (e.g. 3.14)</li>
            <li>Exponentiation (^) and modulo (%)</li>
            <li>Function calls and assignment statements</li>
            <li>Semantic type checking or variable declarations</li>
          </ul>
        </div>

      </div>

      {/* Technologies & Implementation Architecture */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-3 text-xs text-slate-300">
        <h3 className="font-bold text-base text-white flex items-center gap-2">
          <Code2 className="w-4 h-4 text-cyan-400" />
          Implementation Architecture
        </h3>
        <p className="leading-relaxed">
          The core parsing algorithms originated from the Python recursive-descent syntax checker described in Appendix A of the report, transformed into a production-grade, reactive TypeScript simulation engine. The application utilizes React 19, TypeScript, Tailwind CSS, Framer Motion, and Lucide React icons to provide an interactive educational experience suitable for faculty evaluation.
        </p>
      </div>

    </div>
  );
};
