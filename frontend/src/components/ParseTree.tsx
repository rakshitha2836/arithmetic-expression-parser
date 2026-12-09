// src/components/ParseTree.tsx
import React, { useState, useRef } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Share2, Layers } from 'lucide-react';
import { ParseTreeNode } from '../parser/types';
import { layoutParseTree } from '../parser/parseTreeBuilder';

interface ParseTreeProps {
  parseTree: ParseTreeNode | null;
}

export const ParseTree: React.FC<ParseTreeProps> = ({ parseTree }) => {
  const [zoom, setZoom] = useState(1);
  const [selectedNode, setSelectedNode] = useState<ParseTreeNode | null>(null);

  if (!parseTree) {
    return (
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-12 text-center text-slate-500 font-mono text-sm">
        Parse tree unavailable. Input a valid arithmetic expression to generate the syntax tree.
      </div>
    );
  }

  const { tree, width, height } = layoutParseTree(parseTree);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.15, 2.0));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.5));
  const handleResetZoom = () => setZoom(1);

  // Recursively render branches
  const renderLines = (node: ParseTreeNode) => {
    if (!node.children || node.children.length === 0) return null;

    return (
      <React.Fragment key={`lines-${node.id}`}>
        {node.children.map((child) => (
          <React.Fragment key={`link-${node.id}-${child.id}`}>
            <line
              x1={node.x}
              y1={node.y}
              x2={child.x}
              y2={child.y}
              stroke="#475569"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.65"
            />
            {renderLines(child)}
          </React.Fragment>
        ))}
      </React.Fragment>
    );
  };

  // Recursively render node circles
  const renderNodes = (node: ParseTreeNode) => {
    let fill = '#6366f1'; // Indigo for non-terminals (E, T, F, E', T')
    let radius = 18;

    if (['+', '-', '*', '/'].includes(node.symbol)) {
      fill = '#f59e0b'; // Amber for operators
      radius = 16;
    } else if (['(', ')'].includes(node.symbol)) {
      fill = '#8b5cf6'; // Violet for brackets
      radius = 15;
    } else if (node.symbol === 'ε') {
      fill = '#64748b'; // Gray for empty string
      radius = 14;
    } else if (node.children.length === 0) {
      fill = '#10b981'; // Emerald for concrete terminals (identifiers/numbers)
      radius = 16;
    }

    const isSelected = selectedNode?.id === node.id;

    return (
      <React.Fragment key={`node-${node.id}`}>
        <g
          onClick={() => setSelectedNode(node)}
          className="cursor-pointer group transition-transform duration-200"
        >
          {isSelected && (
            <circle
              cx={node.x}
              cy={node.y}
              r={radius + 5}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeDasharray="4 2"
              className="animate-spin"
            />
          )}

          <circle
            cx={node.x}
            cy={node.y}
            r={radius}
            fill={fill}
            filter="drop-shadow(0 4px 6px rgba(0,0,0,0.35))"
            className="group-hover:stroke-2 group-hover:stroke-white transition-all"
          />

          <text
            x={node.x}
            y={(node.y ?? 0) + 4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11px"
            fontWeight="bold"
            fontFamily="monospace"
            className="select-none pointer-events-none"
          >
            {node.symbol}
          </text>
        </g>

        {node.children && node.children.map((c) => renderNodes(c))}
      </React.Fragment>
    );
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
      
      {/* Top Header & Zoom Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold font-mono uppercase tracking-wide text-white">
              Dynamic Parse Tree Visualizer (Figures 5.2 - 5.4)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Hierarchical syntax derivation showing operator precedence and left associativity.
          </p>
        </div>

        {/* Zoom Controls & Legend */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={handleZoomIn}
              title="Zoom In"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              title="Zoom Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetZoom}
              title="Reset View"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono text-slate-400 text-[11px]">
              {Math.round(zoom * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="relative w-full bg-[#080B13] border border-slate-800/80 rounded-xl overflow-auto min-h-[460px] p-6 flex items-center justify-center">
        {tree && (
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease-out',
            }}
          >
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              className="overflow-visible"
            >
              {renderLines(tree)}
              {renderNodes(tree)}
            </svg>
          </div>
        )}
      </div>

      {/* Node Inspector Details */}
      {selectedNode && (
        <div className="p-3 bg-slate-900 rounded-xl border border-indigo-500/30 text-xs font-mono text-slate-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold">Inspecting Node:</span>
            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
              {selectedNode.symbol}
            </span>
            <span className="text-slate-400 ml-2">Type:</span>
            <span className="text-white">
              {selectedNode.isTerminal ? 'Terminal Symbol' : 'Non-Terminal Variable'}
            </span>
            {selectedNode.ruleApplied && (
              <>
                <span className="text-slate-400 ml-2">Rule:</span>
                <span className="text-cyan-300 font-bold">{selectedNode.ruleApplied}</span>
              </>
            )}
          </div>
          <button
            onClick={() => setSelectedNode(null)}
            className="text-slate-500 hover:text-slate-300 text-[11px]"
          >
            [dismiss]
          </button>
        </div>
      )}
    </div>
  );
};
