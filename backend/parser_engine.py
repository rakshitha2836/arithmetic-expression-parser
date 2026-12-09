"""
CFG PARSER ENGINE — Python Implementation
Context-Free Grammar & LL(1) Recursive-Descent Parser for Arithmetic Expressions
Course: 24CST53 | Nagarjuna College of Engineering and Technology (NCET), Bengaluru
Guide: Dr. Gopinath A R
Team: Rafsha SM, Rajeshwari, Rakshitha, Rashid Bhat
"""

from enum import Enum
from typing import List, Dict, Any, Optional


class TokenType(str, Enum):
    ID = "ID"
    NUM = "NUM"
    PLUS = "PLUS"
    MINUS = "MINUS"
    MUL = "MUL"
    DIV = "DIV"
    LPAREN = "LPAREN"
    RPAREN = "RPAREN"
    EOF = "EOF"


class TokenizerError(ValueError):
    def __init__(self, message: str, position: int = 0):
        super().__init__(message)
        self.position = position


class Token:
    def __init__(
        self,
        token_type: TokenType,
        value: str,
        position: int,
        length: int = 1,
        line: int = 1,
        column: int = 1,
    ):
        self.type = token_type
        self.value = value
        self.position = position
        self.length = length
        self.line = line
        self.column = column

    def to_dict(self) -> Dict[str, Any]:
        return {
            "type": self.type.value,
            "value": self.value,
            "position": self.position,
            "length": self.length,
            "line": self.line,
            "column": self.column,
        }


class Tokenizer:
    def __init__(self, text: str):
        self.text = text
        self.pos = 0
        self.length = len(text)
        self.line = 1
        self.column = 1

    def error(self, msg: str, pos: Optional[int] = None):
        target_pos = self.pos if pos is None else pos
        raise TokenizerError(msg, target_pos)

    def tokenize(self) -> List[Token]:
        tokens: List[Token] = []
        if not self.text or not self.text.strip():
            raise TokenizerError(
                "Input expression is empty. Please enter an arithmetic expression.", 0
            )

        while self.pos < self.length:
            char = self.text[self.pos]

            # 1. Skip whitespace
            if char.isspace():
                if char == "\n":
                    self.line += 1
                    self.column = 1
                else:
                    self.column += 1
                self.pos += 1
                continue

            # 2. Reject leading-dot decimal numbers (e.g. .5)
            if char == "." and self.pos + 1 < self.length and self.text[self.pos + 1].isdigit():
                self.error(
                    "Decimal numbers (floating point) are not supported. Only non-negative integers are permitted in this grammar.",
                    self.pos,
                )

            # 3. Integer constants: [0-9]+
            if char.isdigit() and char.isascii():
                start_pos = self.pos
                start_col = self.column
                val = ""
                while (
                    self.pos < self.length
                    and self.text[self.pos].isdigit()
                    and self.text[self.pos].isascii()
                ):
                    val += self.text[self.pos]
                    self.pos += 1
                    self.column += 1

                if self.pos < self.length and self.text[self.pos] == ".":
                    self.error(
                        f"Decimal numbers ('{val}...') are not supported. The grammar only allows integer constants.",
                        start_pos,
                    )

                tokens.append(
                    Token(TokenType.NUM, val, start_pos, len(val), self.line, start_col)
                )
                continue

            # 4. Identifiers: [A-Za-z][A-Za-z0-9]*
            if char.isalpha() and char.isascii():
                start_pos = self.pos
                start_col = self.column
                val = ""
                while (
                    self.pos < self.length
                    and self.text[self.pos].isalnum()
                    and self.text[self.pos].isascii()
                ):
                    val += self.text[self.pos]
                    self.pos += 1
                    self.column += 1

                tokens.append(
                    Token(TokenType.ID, val, start_pos, len(val), self.line, start_col)
                )
                continue

            # 5. Operators and parentheses
            start_pos = self.pos
            start_col = self.column
            single_map = {
                "+": TokenType.PLUS,
                "-": TokenType.MINUS,
                "*": TokenType.MUL,
                "/": TokenType.DIV,
                "(": TokenType.LPAREN,
                ")": TokenType.RPAREN,
            }
            if char in single_map:
                tokens.append(
                    Token(single_map[char], char, start_pos, 1, self.line, start_col)
                )
                self.pos += 1
                self.column += 1
            else:
                self.error(
                    f"Illegal character '{char}' at position {start_pos}. It is outside the terminal alphabet Σ = {{ID, NUM, +, -, *, /, (, )}}.",
                    start_pos,
                )

        tokens.append(Token(TokenType.EOF, "$", self.length, 1, self.line, self.column))
        return tokens


class ParseTreeNode:
    _counter = 0

    def __init__(
        self,
        symbol: str,
        value: Optional[str] = None,
        is_terminal: bool = False,
        is_operator: bool = False,
        rule_applied: Optional[str] = None,
        children: Optional[List["ParseTreeNode"]] = None,
    ):
        ParseTreeNode._counter += 1
        self.id = f"node_{ParseTreeNode._counter}"
        self.symbol = symbol
        self.value = value
        self.is_terminal = is_terminal
        self.is_operator = is_operator
        self.rule_applied = rule_applied
        self.children: List["ParseTreeNode"] = children if children is not None else []
        self.depth = 0

    def clone(self) -> "ParseTreeNode":
        return ParseTreeNode(
            symbol=self.symbol,
            value=self.value,
            is_terminal=self.is_terminal,
            is_operator=self.is_operator,
            rule_applied=self.rule_applied,
            children=[c.clone() for c in self.children],
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "symbol": self.symbol,
            "value": self.value,
            "isTerminal": self.is_terminal,
            "isOperator": self.is_operator,
            "ruleApplied": self.rule_applied,
            "depth": self.depth,
            "children": [c.to_dict() for c in self.children],
        }


def build_ast_from_parse_tree(node: Optional[ParseTreeNode]) -> Optional[Dict[str, Any]]:
    if node is None:
        return None

    counter = [0]

    def next_id() -> str:
        counter[0] += 1
        return f"ast_{counter[0]}"

    def collapse(n: ParseTreeNode) -> Optional[Dict[str, Any]]:
        if n.symbol == "ID":
            val = n.children[0].symbol if n.children else (n.value or "id")
            return {"id": next_id(), "type": "IDENTIFIER", "value": val}
        if n.symbol == "NUM":
            val = n.children[0].symbol if n.children else (n.value or "0")
            return {"id": next_id(), "type": "NUMBER", "value": val}
        if n.symbol == "F" and len(n.children) == 3 and n.children[0].symbol == "(":
            return collapse(n.children[1])
        if len(n.children) == 3 and n.children[1].symbol in ("+", "-", "*", "/"):
            return {
                "id": next_id(),
                "type": "BINARY_OP",
                "op": n.children[1].symbol,
                "left": collapse(n.children[0]),
                "right": collapse(n.children[2]),
            }
        if len(n.children) == 1:
            return collapse(n.children[0])
        for child in n.children:
            res = collapse(child)
            if res is not None:
                return res
        return None

    return collapse(node)


def build_leftmost_derivation(parse_tree: Optional[ParseTreeNode]) -> List[Dict[str, Any]]:
    if parse_tree is None:
        return []

    root = parse_tree.clone()
    frontier: List[ParseTreeNode] = [root]
    steps: List[Dict[str, Any]] = [
        {"step": 0, "rule": "Start symbol", "form": " ".join(n.symbol for n in frontier)}
    ]

    while True:
        idx = next(
            (i for i, n in enumerate(frontier) if not n.is_terminal and len(n.children) > 0),
            -1,
        )
        if idx == -1:
            break

        target = frontier[idx]
        frontier = frontier[:idx] + target.children + frontier[idx + 1 :]
        rule = target.rule_applied or f"{target.symbol} → {' '.join(c.symbol for c in target.children)}"
        steps.append(
            {
                "step": len(steps),
                "rule": rule,
                "form": " ".join(n.symbol for n in frontier),
            }
        )

    has_lexeme = any(
        n.symbol in ("ID", "NUM") and len(n.children) > 0 for n in frontier
    )
    if has_lexeme:
        concrete = [
            n.children[0].symbol if n.symbol in ("ID", "NUM") and n.children else n.symbol
            for n in frontier
        ]
        steps.append(
            {
                "step": len(steps),
                "rule": "Lexical substitution (ID / NUM → lexeme)",
                "form": " ".join(concrete),
            }
        )

    return steps


class ParserExecutionEngine:
    def __init__(self, raw_input: str):
        self.raw_input = raw_input
        self.tokens: List[Token] = []
        self.cursor = 0
        self.steps: List[Dict[str, Any]] = []
        self.call_stack: List[str] = []
        self.symbol_stack: List[str] = ["Z0"]
        self.consumed_lexemes: List[str] = []
        self.current_state = "q0"
        self.max_stack_depth = 0
        ParseTreeNode._counter = 0

    def current_token(self) -> Token:
        if self.cursor < len(self.tokens):
            return self.tokens[self.cursor]
        return Token(TokenType.EOF, "$", len(self.raw_input), 1)

    def remaining_input_string(self) -> str:
        rem = " ".join(t.value for t in self.tokens[self.cursor :])
        return rem or "$"

    def current_sentential_form(self) -> str:
        stack_syms = [s for s in self.symbol_stack if s != "Z0"]
        parts = self.consumed_lexemes + stack_syms
        return " ".join(parts) if parts else "ε"

    def update_max_depth(self):
        depth = max(0, len(self.symbol_stack) - 1)
        if depth > self.max_stack_depth:
            self.max_stack_depth = depth

    def log_step(
        self,
        action: str,
        function_name: str,
        non_terminal: str,
        production_rule: Optional[str],
        explanation: str,
        to_state: str,
        operation: str,
        operation_label: str,
        stack_before: List[str],
        stack_after: List[str],
        transition: str,
        consumed: Optional[Token] = None,
        status: str = "PARSING",
    ):
        from_state = self.current_state
        self.current_state = to_state
        curr = self.current_token()

        self.steps.append(
            {
                "stepNumber": len(self.steps) + 1,
                "action": action,
                "functionName": function_name,
                "nonTerminal": non_terminal,
                "productionRule": production_rule,
                "consumedToken": consumed.to_dict() if consumed else None,
                "currentToken": curr.to_dict(),
                "tokenIndex": self.cursor,
                "totalTokens": max(0, len(self.tokens) - 1),
                "remainingInput": self.remaining_input_string(),
                "callStack": list(self.call_stack),
                "fromState": from_state,
                "toState": to_state,
                "operation": operation,
                "operationLabel": operation_label,
                "stackBefore": list(stack_before),
                "stackAfter": list(stack_after),
                "transition": transition,
                "sententialForm": self.current_sentential_form(),
                "explanation": explanation,
                "status": status,
            }
        )

    def match(self, expected_type: TokenType, error_context: Optional[str] = None) -> Token:
        curr = self.current_token()
        if curr.type == expected_type:
            self.cursor += 1
            return curr
        raise SyntaxError(
            error_context
            or f"Expected token of type '{expected_type.value}', but found '{curr.value}' at position {curr.position}."
        )

    # E -> T E' , E' -> + T E' | - T E' | eps
    def parse_E(self) -> ParseTreeNode:
        self.call_stack.append("parse_expression()")
        look = self.current_token()

        stack_before = list(self.symbol_stack)
        if self.symbol_stack and self.symbol_stack[0] == "E":
            self.symbol_stack.pop(0)
            self.symbol_stack = ["T", "E'"] + self.symbol_stack
            self.update_max_depth()

        self.log_step(
            "Enter E (Expression)",
            "parse_expression()",
            "E",
            "E → T E'",
            "Evaluating expression level E: pops E and pushes Term T followed by expression tail E' for + / -.",
            "qE",
            "ENTER",
            "PUSH T E'",
            stack_before,
            list(self.symbol_stack),
            f"δ({self.current_state}, {look.value}, E) = (qE, T·E')",
        )

        first_term = self.parse_T()
        curr_e = ParseTreeNode(
            symbol="E", children=[first_term], is_terminal=False, rule_applied="E → T"
        )

        while True:
            tok = self.current_token()
            if tok.type in (TokenType.PLUS, TokenType.MINUS):
                stack_before_op = list(self.symbol_stack)
                op_tok = self.match(tok.type)
                op_name = "Addition (+)" if tok.type == TokenType.PLUS else "Subtraction (-)"

                if self.symbol_stack and self.symbol_stack[0] == "E'":
                    self.symbol_stack.pop(0)
                    self.symbol_stack = ["T", "E'"] + self.symbol_stack
                    self.update_max_depth()
                self.consumed_lexemes.append(op_tok.value)

                self.log_step(
                    f"Consume '{op_tok.value}'",
                    "parse_expression()",
                    "E'",
                    f"E' → {op_tok.value} T E'",
                    f"{op_name} operator matched. Expanding E' → {op_tok.value} T E' and descending into next Term T.",
                    "qE",
                    "MATCH",
                    f"MATCH '{op_tok.value}'",
                    stack_before_op,
                    list(self.symbol_stack),
                    f"δ({self.current_state}, {op_tok.value}, E') = (qE, T·E')",
                    op_tok,
                )

                next_term = self.parse_T()
                curr_e = ParseTreeNode(
                    symbol="E",
                    children=[
                        curr_e,
                        ParseTreeNode(
                            symbol=op_tok.value,
                            value=op_tok.value,
                            is_terminal=True,
                            is_operator=True,
                        ),
                        next_term,
                    ],
                    is_terminal=False,
                    rule_applied=f"E → E {op_tok.value} T",
                )
            else:
                stack_before_eps = list(self.symbol_stack)
                if self.symbol_stack and self.symbol_stack[0] == "E'":
                    self.symbol_stack.pop(0)

                self.log_step(
                    "Apply E' → ε",
                    "parse_expression()",
                    "E'",
                    "E' → ε",
                    f"Lookahead '{tok.value}' is in FOLLOW(E') = {{ ), $ }}. Expanding E' → ε and popping E'.",
                    "qE",
                    "EPSILON",
                    "POP E' (ε)",
                    stack_before_eps,
                    list(self.symbol_stack),
                    f"δ({self.current_state}, {tok.value}, E') = (qE, ε)",
                )
                break

        self.call_stack.pop()
        return curr_e

    # T -> F T' , T' -> * F T' | / F T' | eps
    def parse_T(self) -> ParseTreeNode:
        self.call_stack.append("parse_term()")
        look = self.current_token()

        stack_before = list(self.symbol_stack)
        if self.symbol_stack and self.symbol_stack[0] == "T":
            self.symbol_stack.pop(0)
            self.symbol_stack = ["F", "T'"] + self.symbol_stack
            self.update_max_depth()

        self.log_step(
            "Enter T (Term)",
            "parse_term()",
            "T",
            "T → F T'",
            "Evaluating term level T: pops T and pushes Factor F followed by term tail T' for * / /.",
            "qT",
            "ENTER",
            "PUSH F T'",
            stack_before,
            list(self.symbol_stack),
            f"δ({self.current_state}, {look.value}, T) = (qT, F·T')",
        )

        first_factor = self.parse_F()
        curr_t = ParseTreeNode(
            symbol="T", children=[first_factor], is_terminal=False, rule_applied="T → F"
        )

        while True:
            tok = self.current_token()
            if tok.type in (TokenType.MUL, TokenType.DIV):
                stack_before_op = list(self.symbol_stack)
                op_tok = self.match(tok.type)
                op_name = "Multiplication (*)" if tok.type == TokenType.MUL else "Division (/)"

                if self.symbol_stack and self.symbol_stack[0] == "T'":
                    self.symbol_stack.pop(0)
                    self.symbol_stack = ["F", "T'"] + self.symbol_stack
                    self.update_max_depth()
                self.consumed_lexemes.append(op_tok.value)

                self.log_step(
                    f"Consume '{op_tok.value}'",
                    "parse_term()",
                    "T'",
                    f"T' → {op_tok.value} F T'",
                    f"{op_name} operator matched (higher precedence than + / -). Expanding T' → {op_tok.value} F T'.",
                    "qT",
                    "MATCH",
                    f"MATCH '{op_tok.value}'",
                    stack_before_op,
                    list(self.symbol_stack),
                    f"δ({self.current_state}, {op_tok.value}, T') = (qT, F·T')",
                    op_tok,
                )

                next_factor = self.parse_F()
                curr_t = ParseTreeNode(
                    symbol="T",
                    children=[
                        curr_t,
                        ParseTreeNode(
                            symbol=op_tok.value,
                            value=op_tok.value,
                            is_terminal=True,
                            is_operator=True,
                        ),
                        next_factor,
                    ],
                    is_terminal=False,
                    rule_applied=f"T → T {op_tok.value} F",
                )
            else:
                stack_before_eps = list(self.symbol_stack)
                if self.symbol_stack and self.symbol_stack[0] == "T'":
                    self.symbol_stack.pop(0)

                self.log_step(
                    "Apply T' → ε",
                    "parse_term()",
                    "T'",
                    "T' → ε",
                    f"Lookahead '{tok.value}' is in FOLLOW(T') = {{ +, -, ), $ }}. Expanding T' → ε and popping T'.",
                    "qT",
                    "EPSILON",
                    "POP T' (ε)",
                    stack_before_eps,
                    list(self.symbol_stack),
                    f"δ({self.current_state}, {tok.value}, T') = (qT, ε)",
                )
                break

        self.call_stack.pop()
        return curr_t

    # F -> ( E ) | ID | NUM
    def parse_F(self) -> ParseTreeNode:
        self.call_stack.append("parse_factor()")
        tok = self.current_token()

        if tok.type == TokenType.ID:
            stack_before = list(self.symbol_stack)
            id_tok = self.match(TokenType.ID)
            if self.symbol_stack and self.symbol_stack[0] == "F":
                self.symbol_stack.pop(0)
            self.consumed_lexemes.append(id_tok.value)

            self.log_step(
                f"Match ID({id_tok.value})",
                "parse_factor()",
                "F",
                "F → ID",
                f"Recognized identifier '{id_tok.value}' at position {id_tok.position}. Applied F → ID and popped F.",
                "qF",
                "MATCH",
                f"MATCH ID({id_tok.value})",
                stack_before,
                list(self.symbol_stack),
                f"δ({self.current_state}, ID({id_tok.value}), F) = (qF, ε)",
                id_tok,
            )

            self.call_stack.pop()
            return ParseTreeNode(
                symbol="F",
                is_terminal=False,
                rule_applied="F → ID",
                children=[
                    ParseTreeNode(
                        symbol="ID",
                        value=id_tok.value,
                        is_terminal=True,
                        children=[ParseTreeNode(symbol=id_tok.value, is_terminal=True)],
                    )
                ],
            )

        if tok.type == TokenType.NUM:
            stack_before = list(self.symbol_stack)
            num_tok = self.match(TokenType.NUM)
            if self.symbol_stack and self.symbol_stack[0] == "F":
                self.symbol_stack.pop(0)
            self.consumed_lexemes.append(num_tok.value)

            self.log_step(
                f"Match NUM({num_tok.value})",
                "parse_factor()",
                "F",
                "F → NUM",
                f"Recognized integer literal '{num_tok.value}' at position {num_tok.position}. Applied F → NUM and popped F.",
                "qF",
                "MATCH",
                f"MATCH NUM({num_tok.value})",
                stack_before,
                list(self.symbol_stack),
                f"δ({self.current_state}, NUM({num_tok.value}), F) = (qF, ε)",
                num_tok,
            )

            self.call_stack.pop()
            return ParseTreeNode(
                symbol="F",
                is_terminal=False,
                rule_applied="F → NUM",
                children=[
                    ParseTreeNode(
                        symbol="NUM",
                        value=num_tok.value,
                        is_terminal=True,
                        children=[ParseTreeNode(symbol=num_tok.value, is_terminal=True)],
                    )
                ],
            )

        if tok.type == TokenType.LPAREN:
            stack_before_open = list(self.symbol_stack)
            lparen = self.match(TokenType.LPAREN)
            if self.symbol_stack and self.symbol_stack[0] == "F":
                self.symbol_stack.pop(0)
                self.symbol_stack = ["E", ")"] + self.symbol_stack
                self.update_max_depth()
            self.consumed_lexemes.append("(")

            self.log_step(
                "Match '('",
                "parse_factor()",
                "F",
                "F → ( E )",
                f"Opening parenthesis '(' matched at position {lparen.position}. Pushed E and ')' onto stack to parse nested sub-expression.",
                "qF",
                "MATCH",
                "MATCH '(' & PUSH E )",
                stack_before_open,
                list(self.symbol_stack),
                f"δ({self.current_state}, (, F) = (qF, E·))",
                lparen,
            )

            if self.current_token().type == TokenType.RPAREN:
                raise SyntaxError(
                    f"Empty parentheses '()' are not allowed at position {lparen.position}. Expected a factor (ID, NUM, or '(') inside parentheses."
                )

            inner_e = self.parse_E()

            rparen = self.match(
                TokenType.RPAREN,
                f"Expected closing parenthesis ')' to balance opening '(' at position {lparen.position}, but found '{self.current_token().value}' at position {self.current_token().position}.",
            )

            stack_before_close = list(self.symbol_stack)
            if self.symbol_stack and self.symbol_stack[0] == ")":
                self.symbol_stack.pop(0)
            self.consumed_lexemes.append(")")

            self.log_step(
                "Match ')'",
                "parse_factor()",
                "F",
                "F → ( E )",
                f"Closing parenthesis ')' matched at position {rparen.position}. Popped ')' and completed grouped factor F.",
                "qF",
                "MATCH",
                "MATCH ')' (POP)",
                stack_before_close,
                list(self.symbol_stack),
                f"δ({self.current_state}, ), )) = (qF, ε)",
                rparen,
            )

            self.call_stack.pop()
            return ParseTreeNode(
                symbol="F",
                is_terminal=False,
                rule_applied="F → ( E )",
                children=[
                    ParseTreeNode(symbol="(", value="(", is_terminal=True),
                    inner_e,
                    ParseTreeNode(symbol=")", value=")", is_terminal=True),
                ],
            )

        if tok.type == TokenType.EOF:
            raise SyntaxError(
                f"Unexpected end of expression at position {tok.position}. Expected a factor (ID, NUM, or '(')."
            )
        if tok.type == TokenType.RPAREN:
            raise SyntaxError(
                f"Unexpected closing parenthesis ')' at position {tok.position} without a matching opening parenthesis or factor."
            )
        if tok.type in (TokenType.PLUS, TokenType.MINUS, TokenType.MUL, TokenType.DIV):
            raise SyntaxError(
                f"Expected a factor (ID, NUM, or '('), but found operator '{tok.value}' at position {tok.position}. Missing operand or consecutive operators."
            )

        raise SyntaxError(
            f"Expected a factor (ID, NUM, or '('), but found '{tok.value}' at position {tok.position}."
        )

    def execute(self) -> Dict[str, Any]:
        try:
            self.tokens = Tokenizer(self.raw_input).tokenize()

            init_before = ["Z0"]
            self.symbol_stack = ["E", "Z0"]
            self.update_max_depth()

            self.log_step(
                "Initialize parser & push start symbol E",
                "parse()",
                "E",
                "Start symbol: E",
                f"Tokenized input into {len(self.tokens) - 1} lexical tokens plus EOF ($). Pushed start symbol E above Z0.",
                "qE",
                "INIT",
                "INIT (PUSH E)",
                init_before,
                list(self.symbol_stack),
                "δ(q0, ε, Z0) = (qE, E·Z0)",
            )

            parse_tree = self.parse_E()

            remaining = self.current_token()
            if remaining.type != TokenType.EOF:
                if remaining.type in (TokenType.ID, TokenType.NUM):
                    raise SyntaxError(
                        f"Unexpected token '{remaining.value}' at position {remaining.position}. Missing binary operator between operands."
                    )
                if remaining.type == TokenType.RPAREN:
                    raise SyntaxError(
                        f"Unmatched closing parenthesis ')' at position {remaining.position}. No matching opening '(' exists."
                    )
                raise SyntaxError(
                    f"Unexpected extra token '{remaining.value}' at position {remaining.position} after complete arithmetic expression."
                )

            accept_stack = list(self.symbol_stack)
            self.log_step(
                "Check end of input ($)",
                "parse()",
                "EOF",
                "Accept: ($, Z0)",
                f"End of input ($) reached with stack reduced back to bottom marker Z0. All {len(self.tokens) - 1} tokens accepted.",
                "qA",
                "ACCEPT",
                "ACCEPT ($ / Z0)",
                accept_stack,
                accept_stack,
                f"δ({self.current_state}, $, Z0) = (qA, Z0)",
                remaining,
                "ACCEPTED",
            )

            ast_dict = build_ast_from_parse_tree(parse_tree)
            derivation = build_leftmost_derivation(parse_tree)
            explanation = (
                f"Accepted: All {len(self.tokens) - 1} lexical tokens were consumed cleanly and the predictive stack returned to Z0. "
                "Multiplication and division were bound inside terms (T) before addition and subtraction (E), and all parentheses were balanced."
            )

            return {
                "rawInput": self.raw_input,
                "expression": self.raw_input,
                "isValid": True,
                "status": "ACCEPTED",
                "engine": "python-fastapi",
                "tokens": [t.to_dict() for t in self.tokens],
                "steps": self.steps,
                "total_steps": len(self.steps),
                "parseTree": parse_tree.to_dict(),
                "ast": ast_dict,
                "derivation": derivation,
                "maxStackDepth": self.max_stack_depth,
                "explanation": explanation,
            }

        except (TokenizerError, SyntaxError, ValueError) as err:
            err_msg = str(err)
            if isinstance(err, TokenizerError):
                err_pos = err.position
            else:
                err_pos = self.current_token().position

            err_token = self.current_token()
            stack_at_err = list(self.symbol_stack)
            err_func = self.call_stack[-1] if self.call_stack else "parse()"

            self.log_step(
                "Syntax / Lexical error — REJECT",
                err_func,
                "ERROR",
                None,
                f"REJECT: {err_msg}",
                "q_err",
                "ERROR",
                "REJECT (ERROR)",
                stack_at_err,
                stack_at_err,
                f"δ({self.current_state}, {err_token.value}, {stack_at_err[0] if stack_at_err else 'Z0'}) = (q_err, REJECT)",
                None,
                "REJECTED",
            )

            return {
                "rawInput": self.raw_input,
                "expression": self.raw_input,
                "isValid": False,
                "status": "REJECTED",
                "engine": "python-fastapi",
                "tokens": [t.to_dict() for t in self.tokens],
                "steps": self.steps,
                "total_steps": len(self.steps),
                "parseTree": None,
                "ast": None,
                "derivation": [],
                "maxStackDepth": self.max_stack_depth,
                "errorMessage": err_msg,
                "errorPosition": err_pos,
                "actualToken": err_token.value if err_token else "",
                "errorFunction": err_func,
                "ruleViolated": "CFG production rules violated at current lookahead",
                "explanation": f"Rejected: {err_msg}",
            }


def parse_expression(expression: str) -> Dict[str, Any]:
    """Top-level entry point to tokenize and parse an expression."""
    return ParserExecutionEngine(expression).execute()


REPORT_TEST_CASES = [
    {"id": 1, "expression": "a+b", "category": "valid", "notes": "Two identifiers joined by + (Generated by the grammar)", "expected": "ACCEPT"},
    {"id": 2, "expression": "8*3-2", "category": "valid", "notes": "Precedence of * over - (8*3 forms one term T)", "expected": "ACCEPT"},
    {"id": 3, "expression": "(a+b)/c", "category": "valid", "notes": "Parenthesised sum divided (Generated using F → ( E ))", "expected": "ACCEPT"},
    {"id": 4, "expression": "x1 + 25 / y", "category": "valid", "notes": "Identifiers, integer constant, and ignored whitespace", "expected": "ACCEPT"},
    {"id": 5, "expression": "a + * b", "category": "invalid", "notes": "Missing operand after + (Rejected: no factor after +)", "expected": "REJECT"},
    {"id": 6, "expression": "(a+b", "category": "invalid", "notes": "Closing bracket missing (Rejected: ) is expected)", "expected": "REJECT"},
    {"id": 7, "expression": "a b", "category": "invalid", "notes": "Operator missing (Rejected: extra input after a)", "expected": "REJECT"},
    {"id": 8, "expression": "a / / b", "category": "invalid", "notes": "Consecutive operators (Rejected: no factor after first /)", "expected": "REJECT"},
    {"id": 9, "expression": "(7-2)*(x+1)", "category": "valid", "notes": "Nested grouped expressions (Generated by the grammar)", "expected": "ACCEPT"},
    {"id": 10, "expression": "a +", "category": "invalid", "notes": "Right operand missing (Rejected: factor expected after +)", "expected": "REJECT"},
    {"id": 11, "expression": "10-3-2", "category": "valid", "notes": "Left associativity: grouped as (10 - 3) - 2", "expected": "ACCEPT"},
    {"id": 12, "expression": "((a))", "category": "valid", "notes": "Repeated brackets (Generated using F → ( E ) twice)", "expected": "ACCEPT"},
    {"id": 13, "expression": "a $ b", "category": "invalid", "notes": "Illegal character ($ is not a valid token in Σ)", "expected": "REJECT"},
    {"id": 14, "expression": "()", "category": "invalid", "notes": "Empty brackets (Rejected: factor expected inside)", "expected": "REJECT"},
]


def run_test_suite() -> Dict[str, Any]:
    results = []
    passed_count = 0
    for tc in REPORT_TEST_CASES:
        res = parse_expression(tc["expression"])
        actual = "ACCEPT" if res["isValid"] else "REJECT"
        status = "PASS" if actual == tc["expected"] else "FAIL"
        if status == "PASS":
            passed_count += 1
        results.append(
            {
                "id": tc["id"],
                "expression": tc["expression"],
                "category": tc["category"],
                "notes": tc["notes"],
                "expected": tc["expected"],
                "actual": actual,
                "status": status,
                "parserResult": res,
            }
        )
    total = len(REPORT_TEST_CASES)
    valid_tests = sum(1 for r in results if r["category"] == "valid")
    invalid_tests = total - valid_tests
    pct = round((passed_count / total) * 100)
    return {
        "totalTests": total,
        "validTests": valid_tests,
        "invalidTests": invalid_tests,
        "passedCount": passed_count,
        "failedCount": total - passed_count,
        "percentage": pct,
        "results": results,
    }
