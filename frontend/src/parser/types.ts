// src/parser/types.ts
// Comprehensive TypeScript interfaces and types for the CFG Arithmetic Expression Parser

export type TokenType =
  | 'ID'      // Identifier: [A-Za-z][A-Za-z0-9]*
  | 'NUM'     // Non-negative integer: [0-9]+
  | 'PLUS'    // +
  | 'MINUS'   // -
  | 'MUL'     // *
  | 'DIV'     // /
  | 'LPAREN'  // (
  | 'RPAREN'  // )
  | 'EOF';    // End of input marker ($)

export interface Token {
  type: TokenType;
  value: string;
  position: number; // 0-based character index in raw input
  length: number;
}

export type NonTerminalSymbol = 'E' | "E'" | 'T' | "T'" | 'F';

export type ParserStateId = 'q0' | 'qE' | 'qT' | 'qF' | 'qA' | 'q_err';

export type StepOperationType = 'INIT' | 'ENTER' | 'MATCH' | 'EPSILON' | 'ACCEPT' | 'ERROR';

export interface ProductionRule {
  id: string;
  lhs: string;
  rhs: string[];
  display: string;
  description: string;
  grammarType: 'original' | 'transformed';
}

export interface ParseTreeNode {
  id: string;
  symbol: string;
  value?: string;
  children: ParseTreeNode[];
  isTerminal: boolean;
  isOperator?: boolean;
  isEpsilon?: boolean;
  ruleApplied?: string;
  depth: number;
  x?: number;
  y?: number;
}

export interface ASTNode {
  id: string;
  type: 'BINARY_OP' | 'IDENTIFIER' | 'NUMBER';
  op?: '+' | '-' | '*' | '/';
  value?: string;
  left?: ASTNode;
  right?: ASTNode;
}

export interface ParserStep {
  stepNumber: number;
  action: string;
  functionName: string;
  nonTerminal: string;
  productionRule?: string;
  consumedToken?: Token;
  currentToken?: Token;
  tokenIndex: number;
  totalTokens: number;
  remainingInput: string;
  callStack: string[];
  fromState: ParserStateId;
  toState: ParserStateId;
  operation: StepOperationType;
  operationLabel: string;
  stackBefore: string[];
  stackAfter: string[];
  transition: string;
  sententialForm: string;
  activeTreeNodeId?: string;
  explanation: string;
  status: 'PROCESSING' | 'ACCEPTED' | 'REJECTED';
}

export interface DerivationStep {
  step: number;
  rule: string;
  form: string;
}

export interface TokenTraceStatus {
  token: Token;
  status: 'ACCEPTED' | 'ERROR' | 'PENDING';
}

export interface ParserResult {
  rawInput: string;
  isValid: boolean;
  status: 'ACCEPTED' | 'REJECTED';
  tokens: Token[];
  tokenStatuses: TokenTraceStatus[];
  steps: ParserStep[];
  parseTree: ParseTreeNode | null; // Original CFG left-associative parse tree (Figures 5.2-5.4)
  ll1Tree: ParseTreeNode | null;   // Transformed LL(1) parse tree (E, E', T, T', F, epsilon)
  ast: ASTNode | null;
  derivation: DerivationStep[];
  maxStackDepth: number;
  errorMessage?: string;
  errorPosition?: number;
  expectedTokens?: string[];
  actualToken?: string;
  errorFunction?: string;
  ruleViolated?: string;
  explanation: string;
}

export interface TestCase {
  id: number;
  expression: string;
  expected: 'ACCEPT' | 'REJECT';
  actual?: 'ACCEPT' | 'REJECT';
  status?: 'PASS' | 'FAIL';
  notes: string;
  category: 'valid' | 'invalid';
}

export interface FirstFollowSet {
  symbol: NonTerminalSymbol;
  first: string[];
  follow: string[];
  description: string;
}
