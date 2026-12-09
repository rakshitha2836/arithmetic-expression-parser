// src/parser/parseTreeBuilder.ts
// Calculates coordinates for clean SVG tree visualization and transforms ParseTree into AST

import { ParseTreeNode, ASTNode } from './types';

export function layoutParseTree(root: ParseTreeNode | null): {
  tree: ParseTreeNode | null;
  width: number;
  height: number;
} {
  if (!root) {
    return { tree: null, width: 600, height: 400 };
  }

  // Clone tree to avoid mutating parser state directly
  const clonedRoot: ParseTreeNode = JSON.parse(JSON.stringify(root));

  let leafIndex = 0;

  function assignPositions(node: ParseTreeNode, depth: number) {
    node.depth = depth;

    if (!node.children || node.children.length === 0) {
      node.x = leafIndex * 64 + 48;
      leafIndex++;
    } else {
      node.children.forEach((child) => assignPositions(child, depth + 1));
      const firstX = node.children[0].x ?? 0;
      const lastX = node.children[node.children.length - 1].x ?? 0;
      node.x = (firstX + lastX) / 2;
    }

    node.y = depth * 76 + 50;
  }

  assignPositions(clonedRoot, 0);

  function getMaxDepth(node: ParseTreeNode): number {
    if (!node.children || node.children.length === 0) return node.depth;
    return Math.max(...node.children.map(getMaxDepth));
  }

  const maxDepth = getMaxDepth(clonedRoot);
  const totalWidth = Math.max(650, leafIndex * 64 + 90);
  const totalHeight = maxDepth * 76 + 100;

  return {
    tree: clonedRoot,
    width: totalWidth,
    height: totalHeight,
  };
}

/**
 * Builds a simplified Abstract Syntax Tree (AST) from the concrete parse tree
 * Demonstrates how compilers collapse helper non-terminals (E', T') into direct operator nodes
 */
export function buildASTFromParseTree(parseTree: ParseTreeNode | null): ASTNode | null {
  if (!parseTree) return null;

  function collapseNode(node: ParseTreeNode): ASTNode | null {
    if (!node) return null;

    // Direct terminal leaf
    if (node.symbol === 'ID') {
      const val = node.children[0]?.symbol || node.value || 'id';
      return { id: node.id, type: 'IDENTIFIER', value: val };
    }
    if (node.symbol === 'NUM') {
      const val = node.children[0]?.symbol || node.value || '0';
      return { id: node.id, type: 'NUMBER', value: val };
    }

    // Factor with parentheses F -> ( E )
    if (node.symbol === 'F' && node.children.length === 3 && node.children[0].symbol === '(') {
      return collapseNode(node.children[1]);
    }

    // In a left-recursive / precedence parse tree structure:
    // If node is E or T with 3 children: [left, op, right]
    if (node.children.length === 3 && ['+', '-', '*', '/'].includes(node.children[1].symbol)) {
      const leftAst = collapseNode(node.children[0]);
      const op = node.children[1].symbol as '+' | '-' | '*' | '/';
      const rightAst = collapseNode(node.children[2]);
      return {
        id: node.id,
        type: 'BINARY_OP',
        op,
        left: leftAst || undefined,
        right: rightAst || undefined,
      };
    }

    // If single child, pass through
    if (node.children.length === 1) {
      return collapseNode(node.children[0]);
    }

    // Fallback: look through children
    for (const child of node.children) {
      const res = collapseNode(child);
      if (res) return res;
    }

    return null;
  }

  return collapseNode(parseTree);
}
