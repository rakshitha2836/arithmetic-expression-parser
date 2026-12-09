// src/parser/parser.ts
// Genuine Frontend-Only Recursive-Descent LL(1) Parser with Dynamic Step Trace,
// LL(1) Parse Tree (E, E', T, T', F, ε), Original CFG Parse Tree, AST & Leftmost Derivation.

import {
  Token,
  ParserStep,
  ParserResult,
  ParseTreeNode,
  ParserStateId,
  StepOperationType,
  DerivationStep,
  TokenTraceStatus,
} from './types';
import { tokenize, TokenizerError } from './tokenizer';
import { buildASTFromParseTree } from './parseTreeBuilder';

function cloneTree(node: ParseTreeNode): ParseTreeNode {
  return {
    ...node,
    children: node.children.map(cloneTree),
  };
}

let nodeSeq = 0;
function makeNodeId(prefix = 'node'): string {
  nodeSeq += 1;
  return `${prefix}_${nodeSeq}`;
}

/**
 * Generates the exact original-CFG leftmost derivation sequence (Section 5.4)
 * from the constructed original-CFG ParseTree.
 */
export function buildLeftmostDerivation(parseTree: ParseTreeNode | null): DerivationStep[] {
  if (!parseTree) return [];

  const steps: DerivationStep[] = [];
  const root = cloneTree(parseTree);

  let frontier: ParseTreeNode[] = [root];

  const formatFrontier = (items: ParseTreeNode[]): string =>
    items.map((it) => it.symbol).join(' ');

  steps.push({
    step: 0,
    rule: 'Start symbol E',
    form: formatFrontier(frontier),
  });

  while (true) {
    const idx = frontier.findIndex((it) => !it.isTerminal && it.children.length > 0);
    if (idx === -1) break;

    const target = frontier[idx];
    frontier = [
      ...frontier.slice(0, idx),
      ...target.children,
      ...frontier.slice(idx + 1),
    ];

    steps.push({
      step: steps.length,
      rule: target.ruleApplied || `${target.symbol} → ${target.children.map((c) => c.symbol).join(' ')}`,
      form: formatFrontier(frontier),
    });
  }

  const hasLexeme = frontier.some(
    (it) => (it.symbol === 'ID' || it.symbol === 'NUM') && it.children.length > 0
  );

  if (hasLexeme) {
    const concrete = frontier.map((it) =>
      (it.symbol === 'ID' || it.symbol === 'NUM') && it.children.length > 0
        ? it.children[0].symbol
        : it.symbol
    );
    steps.push({
      step: steps.length,
      rule: 'Lexical substitution (ID / NUM → lexeme)',
      form: concrete.join(' '),
    });
  }

  return steps;
}

class ParserSyntaxError extends Error {
  expectedTokens: string[];
  ruleViolated: string;
  position: number;

  constructor(
    message: string,
    expectedTokens: string[],
    ruleViolated: string,
    position: number
  ) {
    super(message);
    this.name = 'ParserSyntaxError';
    this.expectedTokens = expectedTokens;
    this.ruleViolated = ruleViolated;
    this.position = position;
  }
}

export class ParserExecutionEngine {
  private rawInput: string;
  private tokens: Token[] = [];
  private cursor = 0;
  private steps: ParserStep[] = [];
  private callStack: string[] = [];
  private symbolStack: string[] = ['Z0'];
  private consumedLexemes: string[] = [];
  private currentState: ParserStateId = 'q0';
  private maxStackDepth = 0;

  constructor(input: string) {
    this.rawInput = input;
  }

  private currentToken(): Token {
    if (this.cursor < this.tokens.length) {
      return this.tokens[this.cursor];
    }
    return {
      type: 'EOF',
      value: '$',
      position: this.rawInput.length,
      length: 1,
    };
  }

  private remainingInputString(): string {
    const rem = this.tokens.slice(this.cursor).map((t) => t.value).join(' ');
    return rem || '$';
  }

  private currentSententialForm(): string {
    const stackSymbols = this.symbolStack.filter((s) => s !== 'Z0');
    const parts = [...this.consumedLexemes, ...stackSymbols];
    return parts.length > 0 ? parts.join(' ') : 'ε';
  }

  private updateMaxDepth() {
    const depth = Math.max(0, this.symbolStack.length - 1);
    if (depth > this.maxStackDepth) {
      this.maxStackDepth = depth;
    }
  }

  private logStep(
    action: string,
    functionName: string,
    nonTerminal: string,
    productionRule: string | undefined,
    explanation: string,
    toState: ParserStateId,
    operation: StepOperationType,
    operationLabel: string,
    stackBefore: string[],
    stackAfter: string[],
    transition: string,
    consumed?: Token,
    status: 'PROCESSING' | 'ACCEPTED' | 'REJECTED' = 'PROCESSING',
    activeTreeNodeId?: string
  ) {
    const fromState = this.currentState;
    this.currentState = toState;
    const curr = this.currentToken();

    this.steps.push({
      stepNumber: this.steps.length + 1,
      action,
      functionName,
      nonTerminal,
      productionRule,
      consumedToken: consumed,
      currentToken: curr,
      tokenIndex: this.cursor,
      totalTokens: Math.max(0, this.tokens.length - 1),
      remainingInput: this.remainingInputString(),
      callStack: [...this.callStack],
      fromState,
      toState,
      operation,
      operationLabel,
      stackBefore: [...stackBefore],
      stackAfter: [...stackAfter],
      transition,
      sententialForm: this.currentSententialForm(),
      activeTreeNodeId,
      explanation,
      status,
    });
  }

  private match(
    expectedType: string,
    errorContext?: string,
    expectedList: string[] = [expectedType],
    ruleViolated = 'F → ( E )'
  ): Token {
    const curr = this.currentToken();
    if (curr.type === expectedType) {
      this.cursor++;
      return curr;
    }
    throw new ParserSyntaxError(
      errorContext ||
        `Expected '${expectedType}', but found '${curr.value}' at position ${curr.position}.`,
      expectedList,
      ruleViolated,
      curr.position
    );
  }

  // --- E -> T E' ---
  private parse_E(): { cfgNode: ParseTreeNode; ll1Node: ParseTreeNode } {
    this.callStack.push('parse_expression()');
    const look = this.currentToken();
    const ll1ENode: ParseTreeNode = {
      id: makeNodeId('ll1'),
      symbol: 'E',
      children: [],
      isTerminal: false,
      depth: 0,
      ruleApplied: "E → T E'",
    };

    const stackBeforeEnter = [...this.symbolStack];
    if (this.symbolStack[0] === 'E') {
      this.symbolStack.shift();
      this.symbolStack.unshift('T', "E'");
      this.updateMaxDepth();
    }

    this.logStep(
      'Parse E (Expression)',
      'parse_expression()',
      'E',
      "E → T E'",
      "Applying E → T E': parses first Term T, then Expression tail E' for + / - operators.",
      'qE',
      'ENTER',
      "PUSH T E'",
      stackBeforeEnter,
      [...this.symbolStack],
      `δ(${this.currentState}, ${look.value}, E) = (qE, T·E')`,
      undefined,
      'PROCESSING',
      ll1ENode.id
    );

    const firstT = this.parse_T();
    ll1ENode.children.push(firstT.ll1Node);

    let currCfgE: ParseTreeNode = {
      id: makeNodeId('cfg'),
      symbol: 'E',
      children: [firstT.cfgNode],
      isTerminal: false,
      depth: 0,
      ruleApplied: 'E → T',
    };

    const ePrimeTail = this.parse_E_prime(currCfgE);
    ll1ENode.children.push(ePrimeTail.ll1Node);
    currCfgE = ePrimeTail.cfgNode;

    this.callStack.pop();
    return { cfgNode: currCfgE, ll1Node: ll1ENode };
  }

  // --- E' -> + T E' | - T E' | ε ---
  private parse_E_prime(leftCfgE: ParseTreeNode): {
    cfgNode: ParseTreeNode;
    ll1Node: ParseTreeNode;
  } {
    const tok = this.currentToken();
    const ll1EPrime: ParseTreeNode = {
      id: makeNodeId('ll1'),
      symbol: "E'",
      children: [],
      isTerminal: false,
      depth: 0,
    };

    if (tok.type === 'PLUS' || tok.type === 'MINUS') {
      const stackBeforeOp = [...this.symbolStack];
      const opTok = this.match(tok.type);
      const opName = tok.type === 'PLUS' ? 'Addition (+)' : 'Subtraction (-)';

      if (this.symbolStack[0] === "E'") {
        this.symbolStack.shift();
        this.symbolStack.unshift('T', "E'");
        this.updateMaxDepth();
      }
      this.consumedLexemes.push(opTok.value);

      const opLeaf: ParseTreeNode = {
        id: makeNodeId('ll1'),
        symbol: opTok.value,
        value: opTok.value,
        children: [],
        isTerminal: true,
        isOperator: true,
        depth: 0,
      };
      ll1EPrime.ruleApplied = `E' → ${opTok.value} T E'`;
      ll1EPrime.children.push(opLeaf);

      this.logStep(
        `Consume '${opTok.value}'`,
        'parse_expression()',
        "E'",
        `E' → ${opTok.value} T E'`,
        `${opName} operator matched. Applying E' → ${opTok.value} T E' and descending into Term T.`,
        'qE',
        'MATCH',
        `MATCH '${opTok.value}'`,
        stackBeforeOp,
        [...this.symbolStack],
        `δ(${this.currentState}, ${opTok.value}, E') = (qE, T·E')`,
        opTok,
        'PROCESSING',
        opLeaf.id
      );

      const nextT = this.parse_T();
      ll1EPrime.children.push(nextT.ll1Node);

      const combinedCfgE: ParseTreeNode = {
        id: makeNodeId('cfg'),
        symbol: 'E',
        children: [
          leftCfgE,
          {
            id: makeNodeId('cfg'),
            symbol: opTok.value,
            value: opTok.value,
            children: [],
            isTerminal: true,
            isOperator: true,
            depth: 0,
          },
          nextT.cfgNode,
        ],
        isTerminal: false,
        depth: 0,
        ruleApplied: `E → E ${opTok.value} T`,
      };

      const rest = this.parse_E_prime(combinedCfgE);
      ll1EPrime.children.push(rest.ll1Node);
      return { cfgNode: rest.cfgNode, ll1Node: ll1EPrime };
    }

    // E' -> ε
    const stackBeforeEps = [...this.symbolStack];
    if (this.symbolStack[0] === "E'") {
      this.symbolStack.shift();
    }

    const epsNode: ParseTreeNode = {
      id: makeNodeId('ll1'),
      symbol: 'ε',
      children: [],
      isTerminal: true,
      isEpsilon: true,
      depth: 0,
    };
    ll1EPrime.ruleApplied = "E' → ε";
    ll1EPrime.children.push(epsNode);

    this.logStep(
      "Apply E' → ε",
      'parse_expression()',
      "E'",
      "E' → ε",
      `Lookahead '${tok.value}' is not '+' or '-'. Expanding E' → ε (empty tail).`,
      'qE',
      'EPSILON',
      "POP E' (ε)",
      stackBeforeEps,
      [...this.symbolStack],
      `δ(${this.currentState}, ${tok.value}, E') = (qE, ε)`,
      undefined,
      'PROCESSING',
      epsNode.id
    );

    return { cfgNode: leftCfgE, ll1Node: ll1EPrime };
  }

  // --- T -> F T' ---
  private parse_T(): { cfgNode: ParseTreeNode; ll1Node: ParseTreeNode } {
    this.callStack.push('parse_term()');
    const look = this.currentToken();
    const ll1TNode: ParseTreeNode = {
      id: makeNodeId('ll1'),
      symbol: 'T',
      children: [],
      isTerminal: false,
      depth: 0,
      ruleApplied: "T → F T'",
    };

    const stackBeforeEnter = [...this.symbolStack];
    if (this.symbolStack[0] === 'T') {
      this.symbolStack.shift();
      this.symbolStack.unshift('F', "T'");
      this.updateMaxDepth();
    }

    this.logStep(
      'Parse T (Term)',
      'parse_term()',
      'T',
      "T → F T'",
      "Applying T → F T': parses first Factor F, then Term tail T' for * / / operators.",
      'qT',
      'ENTER',
      "PUSH F T'",
      stackBeforeEnter,
      [...this.symbolStack],
      `δ(${this.currentState}, ${look.value}, T) = (qT, F·T')`,
      undefined,
      'PROCESSING',
      ll1TNode.id
    );

    const firstF = this.parse_F();
    ll1TNode.children.push(firstF.ll1Node);

    let currCfgT: ParseTreeNode = {
      id: makeNodeId('cfg'),
      symbol: 'T',
      children: [firstF.cfgNode],
      isTerminal: false,
      depth: 0,
      ruleApplied: 'T → F',
    };

    const tPrimeTail = this.parse_T_prime(currCfgT);
    ll1TNode.children.push(tPrimeTail.ll1Node);
    currCfgT = tPrimeTail.cfgNode;

    this.callStack.pop();
    return { cfgNode: currCfgT, ll1Node: ll1TNode };
  }

  // --- T' -> * F T' | / F T' | ε ---
  private parse_T_prime(leftCfgT: ParseTreeNode): {
    cfgNode: ParseTreeNode;
    ll1Node: ParseTreeNode;
  } {
    const tok = this.currentToken();
    const ll1TPrime: ParseTreeNode = {
      id: makeNodeId('ll1'),
      symbol: "T'",
      children: [],
      isTerminal: false,
      depth: 0,
    };

    if (tok.type === 'MUL' || tok.type === 'DIV') {
      const stackBeforeOp = [...this.symbolStack];
      const opTok = this.match(tok.type);
      const opName = tok.type === 'MUL' ? 'Multiplication (*)' : 'Division (/)';

      if (this.symbolStack[0] === "T'") {
        this.symbolStack.shift();
        this.symbolStack.unshift('F', "T'");
        this.updateMaxDepth();
      }
      this.consumedLexemes.push(opTok.value);

      const opLeaf: ParseTreeNode = {
        id: makeNodeId('ll1'),
        symbol: opTok.value,
        value: opTok.value,
        children: [],
        isTerminal: true,
        isOperator: true,
        depth: 0,
      };
      ll1TPrime.ruleApplied = `T' → ${opTok.value} F T'`;
      ll1TPrime.children.push(opLeaf);

      this.logStep(
        `Consume '${opTok.value}'`,
        'parse_term()',
        "T'",
        `T' → ${opTok.value} F T'`,
        `${opName} operator matched (higher precedence than + / -). Expanding T' → ${opTok.value} F T'.`,
        'qT',
        'MATCH',
        `MATCH '${opTok.value}'`,
        stackBeforeOp,
        [...this.symbolStack],
        `δ(${this.currentState}, ${opTok.value}, T') = (qT, F·T')`,
        opTok,
        'PROCESSING',
        opLeaf.id
      );

      const nextF = this.parse_F();
      ll1TPrime.children.push(nextF.ll1Node);

      const combinedCfgT: ParseTreeNode = {
        id: makeNodeId('cfg'),
        symbol: 'T',
        children: [
          leftCfgT,
          {
            id: makeNodeId('cfg'),
            symbol: opTok.value,
            value: opTok.value,
            children: [],
            isTerminal: true,
            isOperator: true,
            depth: 0,
          },
          nextF.cfgNode,
        ],
        isTerminal: false,
        depth: 0,
        ruleApplied: `T → T ${opTok.value} F`,
      };

      const rest = this.parse_T_prime(combinedCfgT);
      ll1TPrime.children.push(rest.ll1Node);
      return { cfgNode: rest.cfgNode, ll1Node: ll1TPrime };
    }

    // T' -> ε
    const stackBeforeEps = [...this.symbolStack];
    if (this.symbolStack[0] === "T'") {
      this.symbolStack.shift();
    }

    const epsNode: ParseTreeNode = {
      id: makeNodeId('ll1'),
      symbol: 'ε',
      children: [],
      isTerminal: true,
      isEpsilon: true,
      depth: 0,
    };
    ll1TPrime.ruleApplied = "T' → ε";
    ll1TPrime.children.push(epsNode);

    this.logStep(
      "Apply T' → ε",
      'parse_term()',
      "T'",
      "T' → ε",
      `Lookahead '${tok.value}' is not '*' or '/'. Expanding T' → ε (empty tail).`,
      'qT',
      'EPSILON',
      "POP T' (ε)",
      stackBeforeEps,
      [...this.symbolStack],
      `δ(${this.currentState}, ${tok.value}, T') = (qT, ε)`,
      undefined,
      'PROCESSING',
      epsNode.id
    );

    return { cfgNode: leftCfgT, ll1Node: ll1TPrime };
  }

  // --- F -> ( E ) | ID | NUM ---
  private parse_F(): { cfgNode: ParseTreeNode; ll1Node: ParseTreeNode } {
    this.callStack.push('parse_factor()');
    const tok = this.currentToken();

    if (tok.type === 'ID') {
      const stackBefore = [...this.symbolStack];
      const idTok = this.match('ID');
      if (this.symbolStack[0] === 'F') {
        this.symbolStack.shift();
      }
      this.consumedLexemes.push(idTok.value);

      const ll1Node: ParseTreeNode = {
        id: makeNodeId('ll1'),
        symbol: 'F',
        isTerminal: false,
        depth: 0,
        ruleApplied: 'F → ID',
        children: [
          {
            id: makeNodeId('ll1'),
            symbol: 'ID',
            value: idTok.value,
            isTerminal: true,
            depth: 0,
            children: [
              {
                id: makeNodeId('ll1'),
                symbol: idTok.value,
                isTerminal: true,
                depth: 0,
                children: [],
              },
            ],
          },
        ],
      };

      const cfgNode: ParseTreeNode = {
        id: makeNodeId('cfg'),
        symbol: 'F',
        isTerminal: false,
        depth: 0,
        ruleApplied: 'F → ID',
        children: [
          {
            id: makeNodeId('cfg'),
            symbol: 'ID',
            value: idTok.value,
            isTerminal: true,
            depth: 0,
            children: [
              {
                id: makeNodeId('cfg'),
                symbol: idTok.value,
                isTerminal: true,
                depth: 0,
                children: [],
              },
            ],
          },
        ],
      };

      this.logStep(
        `Match ID(${idTok.value})`,
        'parse_factor()',
        'F',
        'F → ID',
        `Recognized identifier '${idTok.value}' at position ${idTok.position}. Applied F → ID and popped F.`,
        'qF',
        'MATCH',
        `MATCH ID(${idTok.value})`,
        stackBefore,
        [...this.symbolStack],
        `δ(${this.currentState}, ID(${idTok.value}), F) = (qF, ε)`,
        idTok,
        'PROCESSING',
        ll1Node.id
      );

      this.callStack.pop();
      return { cfgNode, ll1Node };
    }

    if (tok.type === 'NUM') {
      const stackBefore = [...this.symbolStack];
      const numTok = this.match('NUM');
      if (this.symbolStack[0] === 'F') {
        this.symbolStack.shift();
      }
      this.consumedLexemes.push(numTok.value);

      const ll1Node: ParseTreeNode = {
        id: makeNodeId('ll1'),
        symbol: 'F',
        isTerminal: false,
        depth: 0,
        ruleApplied: 'F → NUM',
        children: [
          {
            id: makeNodeId('ll1'),
            symbol: 'NUM',
            value: numTok.value,
            isTerminal: true,
            depth: 0,
            children: [
              {
                id: makeNodeId('ll1'),
                symbol: numTok.value,
                isTerminal: true,
                depth: 0,
                children: [],
              },
            ],
          },
        ],
      };

      const cfgNode: ParseTreeNode = {
        id: makeNodeId('cfg'),
        symbol: 'F',
        isTerminal: false,
        depth: 0,
        ruleApplied: 'F → NUM',
        children: [
          {
            id: makeNodeId('cfg'),
            symbol: 'NUM',
            value: numTok.value,
            isTerminal: true,
            depth: 0,
            children: [
              {
                id: makeNodeId('cfg'),
                symbol: numTok.value,
                isTerminal: true,
                depth: 0,
                children: [],
              },
            ],
          },
        ],
      };

      this.logStep(
        `Match NUM(${numTok.value})`,
        'parse_factor()',
        'F',
        'F → NUM',
        `Recognized integer literal '${numTok.value}' at position ${numTok.position}. Applied F → NUM and popped F.`,
        'qF',
        'MATCH',
        `MATCH NUM(${numTok.value})`,
        stackBefore,
        [...this.symbolStack],
        `δ(${this.currentState}, NUM(${numTok.value}), F) = (qF, ε)`,
        numTok,
        'PROCESSING',
        ll1Node.id
      );

      this.callStack.pop();
      return { cfgNode, ll1Node };
    }

    if (tok.type === 'LPAREN') {
      const stackBeforeOpen = [...this.symbolStack];
      const lparen = this.match('LPAREN');
      if (this.symbolStack[0] === 'F') {
        this.symbolStack.shift();
        this.symbolStack.unshift('E', ')');
        this.updateMaxDepth();
      }
      this.consumedLexemes.push('(');

      const ll1ParenNode: ParseTreeNode = {
        id: makeNodeId('ll1'),
        symbol: 'F',
        isTerminal: false,
        depth: 0,
        ruleApplied: 'F → ( E )',
        children: [
          {
            id: makeNodeId('ll1'),
            symbol: '(',
            value: '(',
            isTerminal: true,
            depth: 0,
            children: [],
          },
        ],
      };

      this.logStep(
        "Match '('",
        'parse_factor()',
        'F',
        'F → ( E )',
        `Opening parenthesis '(' matched at position ${lparen.position}. Pushed E and ')' onto stack for nested sub-expression.`,
        'qF',
        'MATCH',
        "MATCH '(' & PUSH E )",
        stackBeforeOpen,
        [...this.symbolStack],
        `δ(${this.currentState}, (, F) = (qF, E·))`,
        lparen,
        'PROCESSING',
        ll1ParenNode.id
      );

      if (this.currentToken().type === 'RPAREN') {
        throw new ParserSyntaxError(
          `Expected an expression inside parentheses, but found empty '()' at position ${lparen.position}.`,
          ['ID', 'NUM', '('],
          'F → ( E ) requires non-empty Expression E inside parentheses',
          this.currentToken().position
        );
      }

      const innerE = this.parse_E();
      ll1ParenNode.children.push(innerE.ll1Node);

      const rparen = this.match(
        'RPAREN',
        `Missing closing parenthesis ')' to balance opening '(' at position ${lparen.position}. Found '${this.currentToken().value}' instead.`,
        [')'],
        'F → ( E ) requires matching closing parenthesis )'
      );

      const stackBeforeClose = [...this.symbolStack];
      if (this.symbolStack[0] === ')') {
        this.symbolStack.shift();
      }
      this.consumedLexemes.push(')');

      const rLeaf: ParseTreeNode = {
        id: makeNodeId('ll1'),
        symbol: ')',
        value: ')',
        isTerminal: true,
        depth: 0,
        children: [],
      };
      ll1ParenNode.children.push(rLeaf);

      this.logStep(
        "Match ')'",
        'parse_factor()',
        'F',
        'F → ( E )',
        `Closing parenthesis ')' matched at position ${rparen.position}. Popped ')' and completed grouped Factor F.`,
        'qF',
        'MATCH',
        "MATCH ')' (POP)",
        stackBeforeClose,
        [...this.symbolStack],
        `δ(${this.currentState}, ), )) = (qF, ε)`,
        rparen,
        'PROCESSING',
        rLeaf.id
      );

      const cfgNode: ParseTreeNode = {
        id: makeNodeId('cfg'),
        symbol: 'F',
        isTerminal: false,
        depth: 0,
        ruleApplied: 'F → ( E )',
        children: [
          {
            id: makeNodeId('cfg'),
            symbol: '(',
            value: '(',
            isTerminal: true,
            depth: 0,
            children: [],
          },
          innerE.cfgNode,
          {
            id: makeNodeId('cfg'),
            symbol: ')',
            value: ')',
            isTerminal: true,
            depth: 0,
            children: [],
          },
        ],
      };

      this.callStack.pop();
      return { cfgNode, ll1Node: ll1ParenNode };
    }

    if (tok.type === 'EOF') {
      throw new ParserSyntaxError(
        `Expected an operand after operator at position ${tok.position}, but reached end of input.`,
        ['ID', 'NUM', '('],
        'Every binary operator requires a valid Factor (ID, NUM, or (E)) on the right',
        tok.position
      );
    }

    if (tok.type === 'RPAREN') {
      throw new ParserSyntaxError(
        `Unexpected closing parenthesis ')' at position ${tok.position} without matching '(' or factor.`,
        ['ID', 'NUM', '('],
        'F → ( E ) | ID | NUM',
        tok.position
      );
    }

    if (tok.type === 'MUL' || tok.type === 'DIV' || tok.type === 'PLUS' || tok.type === 'MINUS') {
      throw new ParserSyntaxError(
        `A factor (ID, NUM, or '(') was expected at position ${tok.position}, but operator '${tok.value}' was found.`,
        ['ID', 'NUM', '('],
        'Consecutive or leading operators violate F → ( E ) | ID | NUM',
        tok.position
      );
    }

    throw new ParserSyntaxError(
      `Expected a factor (ID, NUM, or '('), but found '${tok.value}' at position ${tok.position}.`,
      ['ID', 'NUM', '('],
      'F → ( E ) | ID | NUM',
      tok.position
    );
  }

  public execute(): ParserResult {
    nodeSeq = 0;

    try {
      this.tokens = tokenize(this.rawInput);

      const initStackBefore = ['Z0'];
      this.symbolStack = ['E', 'Z0'];
      this.updateMaxDepth();

      this.logStep(
        'Initialize parser',
        'parse()',
        'E',
        'Start symbol: E',
        `Tokenized input into ${this.tokens.length - 1} lexical tokens plus EOF ($). Pushed start symbol E above Z0.`,
        'qE',
        'INIT',
        'INIT (PUSH E)',
        initStackBefore,
        [...this.symbolStack],
        'δ(q0, ε, Z0) = (qE, E·Z0)'
      );

      const { cfgNode: parseTree, ll1Node: ll1Tree } = this.parse_E();

      const remainingToken = this.currentToken();
      if (remainingToken.type !== 'EOF') {
        if (remainingToken.type === 'ID' || remainingToken.type === 'NUM') {
          throw new ParserSyntaxError(
            `Unexpected extra token '${remainingToken.value}' at position ${remainingToken.position}. Two operands cannot appear without an operator.`,
            ['+', '-', '*', '/', '$'],
            'E → T E′ / T → F T′ require an operator between operands',
            remainingToken.position
          );
        }
        if (remainingToken.type === 'RPAREN') {
          throw new ParserSyntaxError(
            `Unexpected closing parenthesis ')' at position ${remainingToken.position} with no matching opening '('.`,
            ['+', '-', '*', '/', '$'],
            'Parentheses must be balanced via F → ( E )',
            remainingToken.position
          );
        }
        throw new ParserSyntaxError(
          `Unexpected extra token '${remainingToken.value}' at position ${remainingToken.position} after complete expression.`,
          ['$', '+', '-', '*', '/'],
          'All tokens must be derived from start symbol E',
          remainingToken.position
        );
      }

      const acceptStack = [...this.symbolStack];
      this.logStep(
        'Check end of input ($)',
        'parse()',
        'EOF',
        'Accept: ($, Z0)',
        `All ${this.tokens.length - 1} input tokens consumed cleanly and stack reduced to Z0. Expression belongs to L(G).`,
        'qA',
        'ACCEPT',
        'ACCEPT ($ / Z0)',
        acceptStack,
        acceptStack,
        `δ(${this.currentState}, $, Z0) = (qA, Z0)`,
        remainingToken,
        'ACCEPTED'
      );

      const ast = buildASTFromParseTree(parseTree);
      const derivation = buildLeftmostDerivation(parseTree);
      const hasParens = this.tokens.some((t) => t.type === 'LPAREN');
      const hasIds = this.tokens.some((t) => t.type === 'ID');
      const hasNums = this.tokens.some((t) => t.type === 'NUM');
      const hasMulDiv = this.tokens.some((t) => t.type === 'MUL' || t.type === 'DIV');
      const hasAddSub = this.tokens.some((t) => t.type === 'PLUS' || t.type === 'MINUS');

      const operandDesc =
        hasIds && hasNums
          ? 'identifiers and integer constants'
          : hasIds
          ? 'identifiers'
          : 'integer constants';

      const precDesc =
        hasMulDiv && hasAddSub
          ? ' Multiplication and division were grouped inside Term (T) before addition and subtraction joined them at Expression (E).'
          : hasMulDiv
          ? ' Multiplication/division operators were parsed left-associatively at Term (T).'
          : hasAddSub
          ? ' Addition/subtraction operators were parsed left-associatively at Expression (E).'
          : '';

      const parenDesc = hasParens ? ' Nested parentheses were matched via F → ( E ).' : '';

      const explanation = `The expression is valid because the parser recognized all ${
        this.tokens.length - 1
      } tokens (${operandDesc}) according to the CFG.${precDesc}${parenDesc} All input tokens were consumed and the predictive stack returned to Z0.`;

      const tokenStatuses: TokenTraceStatus[] = this.tokens
        .filter((t) => t.type !== 'EOF')
        .map((t) => ({ token: t, status: 'ACCEPTED' }));

      return {
        rawInput: this.rawInput,
        isValid: true,
        status: 'ACCEPTED',
        tokens: this.tokens,
        tokenStatuses,
        steps: this.steps,
        parseTree,
        ll1Tree,
        ast,
        derivation,
        maxStackDepth: this.maxStackDepth,
        explanation,
      };
    } catch (err: any) {
      const errMsg = err.message || 'Syntax error';
      let errPos = 0;
      let expectedTokens = ['ID', 'NUM', '('];
      let ruleViolated = 'CFG production rules violated at current lookahead';

      if (err instanceof TokenizerError) {
        errPos = err.position;
        expectedTokens = ['ID', 'NUM', '+', '-', '*', '/', '(', ')'];
        ruleViolated = 'Lexical Alphabet Σ = {ID, NUM, +, -, *, /, (, )}';
      } else if (err instanceof ParserSyntaxError) {
        errPos = err.position;
        expectedTokens = err.expectedTokens;
        ruleViolated = err.ruleViolated;
      } else {
        errPos = this.currentToken().position;
      }

      const errToken = this.currentToken();
      const stackAtError = [...this.symbolStack];
      const errFunc = this.callStack[this.callStack.length - 1] || 'parse()';

      this.logStep(
        'Parser syntax error — REJECT',
        errFunc,
        'ERROR',
        undefined,
        `REJECT: ${errMsg}`,
        'q_err',
        'ERROR',
        'REJECT (ERROR)',
        stackAtError,
        stackAtError,
        `δ(${this.currentState}, ${errToken.value}, ${stackAtError[0] || 'Z0'}) = (q_err, REJECT)`,
        undefined,
        'REJECTED'
      );

      const tokenStatuses: TokenTraceStatus[] = this.tokens
        .filter((t) => t.type !== 'EOF')
        .map((t, idx) => {
          if (idx < this.cursor) return { token: t, status: 'ACCEPTED' };
          if (idx === this.cursor) return { token: t, status: 'ERROR' };
          return { token: t, status: 'PENDING' };
        });

      return {
        rawInput: this.rawInput,
        isValid: false,
        status: 'REJECTED',
        tokens: this.tokens.length > 0 ? this.tokens : [],
        tokenStatuses,
        steps: this.steps,
        parseTree: null,
        ll1Tree: null,
        ast: null,
        derivation: [],
        maxStackDepth: this.maxStackDepth,
        errorMessage: errMsg,
        errorPosition: errPos,
        expectedTokens,
        actualToken: errToken?.value || '',
        errorFunction: errFunc,
        ruleViolated,
        explanation: `Expression does not belong to the grammar: ${errMsg}`,
      };
    }
  }
}

export function parseArithmeticExpression(input: string): ParserResult {
  const engine = new ParserExecutionEngine(input);
  return engine.execute();
}
