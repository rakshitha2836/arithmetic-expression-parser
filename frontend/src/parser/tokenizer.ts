// src/parser/tokenizer.ts
// Lexical Analyzer converting arithmetic expression string into formal token stream

import { Token } from './types';

export class TokenizerError extends Error {
  position: number;
  expected?: string;
  constructor(message: string, position: number, expected?: string) {
    super(message);
    this.name = 'TokenizerError';
    this.position = position;
    this.expected = expected;
  }
}

export function tokenize(input: string): Token[] {
  if (!input || input.trim().length === 0) {
    throw new TokenizerError("Input expression is empty. Please enter an arithmetic expression.", 0);
  }

  const tokens: Token[] = [];
  let i = 0;
  const len = input.length;

  while (i < len) {
    const char = input[i];

    // 1. Skip whitespace
    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // 2. Check for decimal numbers starting with dot e.g. .5
    if (char === '.' && i + 1 < len && /[0-9]/.test(input[i + 1])) {
      throw new TokenizerError(
        "Decimal numbers (floating point) are not supported. Only non-negative integers are permitted in this grammar.",
        i
      );
    }

    // 3. Number constants (non-negative integers: [0-9]+)
    if (/[0-9]/.test(char)) {
      const start = i;
      while (i < len && /[0-9]/.test(input[i])) {
        i++;
      }
      // Check if followed by decimal point (e.g. 3.14)
      if (i < len && input[i] === '.') {
        throw new TokenizerError(
          `Decimal numbers ('${input.slice(start, i + 2)}...') are not supported. The grammar only allows integer constants.`,
          start
        );
      }
      const val = input.slice(start, i);
      tokens.push({
        type: 'NUM',
        value: val,
        position: start,
        length: val.length,
      });
      continue;
    }

    // 4. Identifiers: starts with letter, followed by letters or digits [A-Za-z][A-Za-z0-9]*
    if (/[A-Za-z]/.test(char)) {
      const start = i;
      while (i < len && /[A-Za-z0-9]/.test(input[i])) {
        i++;
      }
      const val = input.slice(start, i);
      tokens.push({
        type: 'ID',
        value: val,
        position: start,
        length: val.length,
      });
      continue;
    }

    // 5. Operators and Parentheses
    switch (char) {
      case '+':
        tokens.push({ type: 'PLUS', value: '+', position: i, length: 1 });
        i++;
        break;
      case '-':
        tokens.push({ type: 'MINUS', value: '-', position: i, length: 1 });
        i++;
        break;
      case '*':
        tokens.push({ type: 'MUL', value: '*', position: i, length: 1 });
        i++;
        break;
      case '/':
        tokens.push({ type: 'DIV', value: '/', position: i, length: 1 });
        i++;
        break;
      case '(':
        tokens.push({ type: 'LPAREN', value: '(', position: i, length: 1 });
        i++;
        break;
      case ')':
        tokens.push({ type: 'RPAREN', value: ')', position: i, length: 1 });
        i++;
        break;
      default:
        // Any character outside Σ = {ID, NUM, +, -, *, /, (, )}
        throw new TokenizerError(
          `Illegal character '${char}' at position ${i}. It is outside the terminal alphabet Σ = {ID, NUM, +, -, *, /, (, )}.`,
          i
        );
    }
  }

  // Append End-Of-File / End-Of-Input marker token ($)
  tokens.push({
    type: 'EOF',
    value: '$',
    position: len,
    length: 1,
  });

  return tokens;
}
