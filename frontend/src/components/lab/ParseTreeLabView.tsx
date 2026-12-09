// src/components/lab/ParseTreeLabView.tsx
import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { ASTNode, DerivationStep, ParseTreeNode } from '../../parser/types';
import { layoutParseTree } from '../../parser/parseTreeBuilder';

interface ParseTreeLabViewProps {
  ll1Tree: ParseTreeNode | null;
  cfgTree: ParseTreeNode | null;
  ast: ASTNode | null;
  derivation: DerivationStep[];
  mode: 'll1' | 'cfg' | 'ast' | 'derivation';
  setMode: (mode: 'll1' | 'cfg' | 'ast' | 'derivation') => void;
  activeTreeNodeId?: string;
}

function collectAncestorIds(
  root: ParseTreeNode | null,
  targetId: string | undefined
): Set<string> {
  const path = new Set<string>();
  if (!root || !targetId) return path;

  const dfs = (node: ParseTreeNode): boolean => {
    if (node.id === targetId) {
      path.add(node.id);
      return true;
    }
    for (const ch of node.children) {
      if (dfs(ch)) {
        path.add(node.id);
        return true;
      }
    }
    return false;
  };
  dfs(root);
  return path;
}

export const ParseTreeLabView: React.FC<ParseTreeLabViewProps> = ({
  ll1Tree,
  cfgTree,
  ast,
  derivation,
  mode,
  setMode,
  activeTreeNodeId,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<ParseTreeNode | null>(null);

  const activeSourceTree = mode === 'll1' ? ll1Tree : cfgTree;
  const { tree, width, height } = useMemo(
    () => layoutParseTree(activeSourceTree),
    [activeSourceTree]
  );

  const activePath = useMemo(
    () => collectAncestorIds(tree, mode === 'll1' ? activeTreeNodeId : undefined),
    [tree, mode, activeTreeNodeId]
  );

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const renderLines = (node: ParseTreeNode) => {
    if (!node.children || node.children.length === 0) return null;
    return (
      <React.Fragment key={`lines-${node.id}`}>
        {node.children.map((child) => {
          const onActivePath = activePath.has(node.id) && activePath.has(child.id);
          return (
            <React.Fragment key={`edge-${node.id}-${child.id}`}>
              <line
                x1={node.x}
                y1={node.y}
                x2={child.x}
                y2={child.y}
                stroke={onActivePath ? 'var(--pin-red)' : 'var(--muted)'}
                strokeWidth={onActivePath ? '2.75' : '1.6'}
                strokeOpacity={onActivePath ? '1' : '0.55'}
              />
              {renderLines(child)}
            </React.Fragment>
          );
        })}
      </React.Fragment>
    );
  };

  const renderNodes = (node: ParseTreeNode, depthIndex = 0) => {
    let fill = 'var(--panel-bg)';
    let textColor = 'var(--ink)';
    let radius = 18;

    if (node.isEpsilon || node.symbol === 'ε') {
      fill = 'var(--panel-alt)';
      textColor = 'var(--muted)';
      radius = 14;
    } else if (['E', "E'", 'T', "T'", 'F'].includes(node.symbol) && !node.isTerminal) {
      fill = '#111111';
      textColor = '#FFFFFF';
      radius = 19;
    } else if (['+', '-', '*', '/'].includes(node.symbol)) {
      fill = '#F59E0B';
      textColor = '#141414';
      radius = 16;
    } else if (['(', ')'].includes(node.symbol)) {
      fill = '#8B5CF6';
      textColor = '#FFFFFF';
      radius = 15;
    } else if (node.symbol === 'ID') {
      fill = '#06B6D4';
      textColor = '#141414';
      radius = 16;
    } else if (node.symbol === 'NUM') {
      fill = '#10B981';
      textColor = '#FFFFFF';
      radius = 16;
    } else if (node.children.length === 0) {
      fill = '#0A8754';
      textColor = '#FFFFFF';
      radius = 17;
    }

    const isSelected = selectedNode?.id === node.id;
    const isCurrentStepNode = mode === 'll1' && activeTreeNodeId === node.id;
    const isOnActivePath = activePath.has(node.id);

    return (
      <React.Fragment key={`node-${node.id}`}>
        <motion.g
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18, delay: Math.min(0.4, depthIndex * 0.03) }}
          onClick={() => setSelectedNode(node)}
          style={{ cursor: 'pointer', transformOrigin: `${node.x}px ${node.y}px` }}
        >
          {(isSelected || isCurrentStepNode) && (
            <circle
              cx={node.x}
              cy={node.y}
              r={radius + 6}
              fill="none"
              stroke="var(--pin-red)"
              strokeWidth="2.5"
              strokeDasharray={isCurrentStepNode ? 'none' : '4 2'}
            />
          )}
          <circle
            cx={node.x}
            cy={node.y}
            r={radius}
            fill={fill}
            stroke={isOnActivePath ? 'var(--pin-red)' : 'var(--line)'}
            strokeWidth={isOnActivePath ? '2.5' : '1.5'}
            strokeDasharray={node.isEpsilon ? '3 2' : 'none'}
          />
          <text
            x={node.x}
            y={(node.y ?? 0) + 4}
            textAnchor="middle"
            fill={textColor}
            fontSize="11px"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            style={{ userSelect: 'none', pointerEvents: 'none' }}
          >
            {node.symbol}
          </text>
        </motion.g>
        {node.children.map((ch) => renderNodes(ch, depthIndex + 1))}
      </React.Fragment>
    );
  };

  const renderAsciiAST = (node: ASTNode, prefix = '', isLast = true): string => {
    const opNames: Record<string, string> = {
      '+': 'ADD (+)',
      '-': 'SUBTRACT (-)',
      '*': 'MULTIPLY (*)',
      '/': 'DIVIDE (/)',
    };
    const label =
      node.type === 'BINARY_OP'
        ? opNames[node.op || '+'] || `OP (${node.op})`
        : node.type === 'IDENTIFIER'
        ? `ID(${node.value})`
        : `NUM(${node.value})`;
    let out = prefix + (isLast ? '└── ' : '├── ') + label + '\n';
    const nextPrefix = prefix + (isLast ? '    ' : '│   ');
    const children: ASTNode[] = [];
    if (node.left) children.push(node.left);
    if (node.right) children.push(node.right);
    children.forEach((ch, idx) => {
      out += renderAsciiAST(ch, nextPrefix, idx === children.length - 1);
    });
    return out;
  };

  const renderVisualAST = (node: ASTNode): React.ReactNode => {
    const opNames: Record<string, string> = {
      '+': 'ADD (+)',
      '-': 'SUBTRACT (-)',
      '*': 'MULTIPLY (*)',
      '/': 'DIVIDE (/)',
    };
    const isOp = node.type === 'BINARY_OP';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div
          style={{
            padding: '8px 14px',
            borderRadius: 9999,
            border: '1px solid var(--line)',
            background: isOp ? 'var(--pin-red)' : 'var(--panel-bg)',
            color: isOp ? '#FFFFFF' : 'var(--ink)',
            boxShadow: 'var(--shadow-sm)',
            font: '700 12px var(--mono)',
          }}
        >
          {isOp
            ? opNames[node.op || '+'] || node.op
            : `${node.type === 'IDENTIFIER' ? 'ID' : 'NUM'}(${node.value})`}
        </div>
        {(node.left || node.right) && (
          <div
            style={{
              display: 'flex',
              gap: 24,
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1.5px dashed var(--line)',
            }}
          >
            {node.left && renderVisualAST(node.left)}
            {node.right && renderVisualAST(node.right)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pda-visual-wrap" id="tree-panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginBottom: 12,
          flexWrap: 'wrap',
        }}
      >
        <div className="pin-tabs">
          <button
            type="button"
            className={`pin-tab ${mode === 'll1' ? 'active' : ''}`}
            onClick={() => setMode('ll1')}
          >
            LL(1) Tree
          </button>
          <button
            type="button"
            className={`pin-tab ${mode === 'cfg' ? 'active' : ''}`}
            onClick={() => setMode('cfg')}
          >
            CFG Tree
          </button>
          <button
            type="button"
            className={`pin-tab ${mode === 'ast' ? 'active' : ''}`}
            onClick={() => setMode('ast')}
          >
            AST View
          </button>
          <button
            type="button"
            className={`pin-tab ${mode === 'derivation' ? 'active' : ''}`}
            onClick={() => setMode('derivation')}
          >
            Derivation
          </button>
        </div>

        {(mode === 'll1' || mode === 'cfg') && tree && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="pin-btn-soft"
              style={{ padding: '7px 10px' }}
              onClick={() => setZoom((z) => Math.min(1.9, +(z + 0.15).toFixed(2)))}
              title="Zoom In"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              className="pin-btn-soft"
              style={{ padding: '7px 10px' }}
              onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}
              title="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              className="pin-btn-soft"
              style={{ padding: '7px 12px', fontSize: 11 }}
              onClick={handleResetView}
              title="Reset View"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        )}
      </div>

      {(mode === 'll1' || mode === 'cfg') && (
        <>
          {!tree ? (
            <div
              style={{
                padding: '44px 16px',
                textAlign: 'center',
                borderRadius: 16,
                border: '1.5px dashed var(--line)',
                background: 'var(--panel-bg)',
                font: '600 12px var(--mono)',
                color: 'var(--muted)',
              }}
            >
              Parse tree unavailable for rejected or empty expressions.
            </div>
          ) : (
            <div
              onMouseDown={(e) => {
                setIsDragging(true);
                dragOrigin.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
              }}
              onMouseMove={(e) => {
                if (!isDragging) return;
                setPan({
                  x: e.clientX - dragOrigin.current.x,
                  y: e.clientY - dragOrigin.current.y,
                });
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              title="Drag to pan tree; click any node to inspect"
              style={{
                borderRadius: 16,
                border: '1px solid var(--line)',
                background: 'var(--panel-bg)',
                minHeight: 340,
                maxHeight: 430,
                overflow: 'auto',
                padding: 16,
                display: 'flex',
                justifyContent: 'center',
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
            >
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'top center',
                  transition: isDragging ? 'none' : 'transform 0.18s ease',
                }}
              >
                <svg
                  width={width}
                  height={height}
                  viewBox={`0 0 ${width} ${height}`}
                  style={{ overflow: 'visible' }}
                >
                  {renderLines(tree)}
                  {renderNodes(tree)}
                </svg>
              </div>
            </div>
          )}

          {selectedNode && (
            <div
              style={{
                marginTop: 10,
                padding: '10px 14px',
                borderRadius: 14,
                border: '1px solid var(--line)',
                background: 'var(--panel-bg)',
                font: '600 11.5px var(--mono)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <span>
                Node: <strong>{selectedNode.symbol}</strong> &bull;{' '}
                {selectedNode.isEpsilon
                  ? 'Epsilon (ε)'
                  : selectedNode.isTerminal
                  ? 'Terminal'
                  : 'Non-Terminal'}
                {selectedNode.ruleApplied && (
                  <>
                    {' '}
                    &bull; Rule:{' '}
                    <strong style={{ color: 'var(--accent-green)' }}>
                      {selectedNode.ruleApplied}
                    </strong>
                  </>
                )}
              </span>
              <button
                type="button"
                className="pin-btn-soft"
                style={{ padding: '4px 10px', fontSize: 11 }}
                onClick={() => setSelectedNode(null)}
              >
                Dismiss
              </button>
            </div>
          )}
        </>
      )}

      {mode === 'ast' && (
        <>
          {!ast ? (
            <div
              style={{
                padding: '44px 16px',
                textAlign: 'center',
                borderRadius: 16,
                border: '1.5px dashed var(--line)',
                background: 'var(--panel-bg)',
                font: '600 12px var(--mono)',
                color: 'var(--muted)',
              }}
            >
              Abstract Syntax Tree unavailable for rejected expressions.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  borderRadius: 16,
                  border: '1px solid var(--line)',
                  background: 'var(--panel-bg)',
                  padding: 20,
                  overflowX: 'auto',
                  display: 'flex',
                  justifyContent: 'center',
                  minHeight: 190,
                }}
              >
                {renderVisualAST(ast)}
              </div>
              <pre className="pin-code-block" style={{ marginTop: 0 }}>
                {renderAsciiAST(ast)}
              </pre>
            </div>
          )}
        </>
      )}

      {mode === 'derivation' && (
        <>
          {derivation.length === 0 ? (
            <div
              style={{
                padding: '44px 16px',
                textAlign: 'center',
                borderRadius: 16,
                border: '1.5px dashed var(--line)',
                background: 'var(--panel-bg)',
                font: '600 12px var(--mono)',
                color: 'var(--muted)',
              }}
            >
              Leftmost derivation unavailable for rejected expressions.
            </div>
          ) : (
            <div className="table-responsive" style={{ maxHeight: 380 }}>
              <table className="exec-table">
                <thead>
                  <tr>
                    <th style={{ width: 55 }}>Step</th>
                    <th>Sentential Form</th>
                    <th>Production Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {derivation.map((d) => (
                    <tr key={d.step}>
                      <td>{String(d.step).padStart(2, '0')}</td>
                      <td>
                        <strong>{d.step === 0 ? d.form : `⇒ ${d.form}`}</strong>
                      </td>
                      <td className="muted" style={{ fontSize: 11 }}>
                        {d.rule}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};
