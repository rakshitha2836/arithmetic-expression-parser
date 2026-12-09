// src/components/ASTView.tsx
import React from 'react';
import { GitFork, Layers, CheckCircle2 } from 'lucide-react';
import { ASTNode } from '../parser/types';

interface ASTViewProps {
  ast: ASTNode | null;
}

export const ASTView: React.FC<ASTViewProps> = ({ ast }) => {
  if (!ast) {
    return (
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-8 text-center text-slate-500 font-mono text-sm">
        AST unavailable. Run a valid arithmetic expression to inspect the Abstract Syntax Tree.
      </div>
    );
  }

  // Generate ASCII tree text representation
  const renderAsciiTree = (node: ASTNode, prefix = '', isLast = true): string => {
    let label = '';
    if (node.type === 'BINARY_OP') {
      const opNames: Record<string, string> = {
        '+': 'ADD (+)',
        '-': 'SUBTRACT (-)',
        '*': 'MULTIPLY (*)',
        '/': 'DIVIDE (/)',
      };
      label = opNames[node.op || '+'] || `OP(${node.op})`;
    } else if (node.type === 'IDENTIFIER') {
      label = `ID(${node.value})`;
    } else if (node.type === 'NUMBER') {
      label = `NUM(${node.value})`;
    }

    let result = prefix + (isLast ? '└── ' : '├── ') + label + '\n';
    prefix += isLast ? '    ' : '│   ';

    const children: ASTNode[] = [];
    if (node.left) children.push(node.left);
    if (node.right) children.push(node.right);

    children.forEach((child, idx) => {
      result += renderAsciiTree(child, prefix, idx === children.length - 1);
    });

    return result;
  };

  // Render visual tree nodes recursively
  const renderVisualNode = (node: ASTNode) => {
    return (
      <div className="flex flex-col items-center">
        <div
          className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold shadow-lg ${
            node.type === 'BINARY_OP'
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
              : node.type === 'IDENTIFIER'
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
              : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {node.type === 'BINARY_OP' ? node.op : `${node.type === 'IDENTIFIER' ? 'ID:' : 'NUM:'} ${node.value}`}
        </div>

        {(node.left || node.right) && (
          <div className="flex items-start gap-8 mt-4 relative pt-4 border-t border-slate-700">
            {node.left && <div className="flex flex-col items-center">{renderVisualNode(node.left)}</div>}
            {node.right && <div className="flex flex-col items-center">{renderVisualNode(node.right)}</div>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <GitFork className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
            Abstract Syntax Tree (AST) View
          </h3>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
          Syntactic Noise Collapsed
        </span>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Unlike the concrete parse tree which includes helper non-terminals (<code className="text-white">E'</code>, <code className="text-white">T'</code>) and parenthesis tokens, the Abstract Syntax Tree (AST) preserves purely the semantic operations and their hierarchical operator precedence.
      </p>

      {/* Visual AST */}
      <div className="p-6 bg-[#090D16] border border-slate-800 rounded-xl overflow-x-auto flex justify-center min-h-[220px]">
        {renderVisualNode(ast)}
      </div>

      {/* ASCII AST representation */}
      <div className="space-y-1">
        <span className="text-xs font-mono uppercase text-slate-500 font-bold block">
          ASCII AST Hierarchy:
        </span>
        <pre className="p-4 bg-[#090D16] border border-slate-800 rounded-xl text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre">
          {renderAsciiTree(ast)}
        </pre>
      </div>
    </div>
  );
};
