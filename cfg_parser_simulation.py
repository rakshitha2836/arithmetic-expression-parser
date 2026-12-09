"""
========================================================================================
NAGARJUNA COLLEGE OF ENGINEERING AND TECHNOLOGY
(An Autonomous College under VTU, Belagavi - Accredited by NAAC with 'A' Grade)
DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING

Course: 24CST53 - Formal Languages and Automata Theory / Compiler Design
CCE-1 Simulation: Context-Free Grammar for an Arithmetic Expression Parser

Submitted By:
  - Rafsha SM    (1NC24CS170)
  - Rajeshwari   (1NC24CS171)
  - Rakshitha    (1NC24CS172)
  - Rashid Bhat  (1NC24CS174)

Under the Guidance of:
  Dr. Gopinath A R (Professor & Head, Dept. of CSE, NCET)
========================================================================================

Grammar Definition:
  G = (V, Σ, P, S)
  V = {E, T, F}
  Σ = {ID, NUM, +, -, *, /, (, )}
  S = E

Original CFG Productions:
  E -> E + T | E - T | T
  T -> T * F | T / F | F
  F -> ( E ) | ID | NUM

Transformed LL(1) / Recursive-Descent Productions:
  E  -> T E'
  E' -> + T E' | - T E' | ε
  T  -> F T'
  T' -> * F T' | / F T' | ε
  F  -> ( E ) | ID | NUM
========================================================================================
"""

import sys
import re

# ---------------------------------------------------------------------------
# 1. Lexical Analyser (Tokenizer)
# ---------------------------------------------------------------------------

TOKEN_REGEX = re.compile(r'\s*([A-Za-z][A-Za-z0-9]*|[0-9]+|[()+*/-]|\S)')

def tokenize(text):
    """
    Scans input string and returns list of (token_type, token_value, position).
    Enforces terminal alphabet Sigma = {ID, NUM, +, -, *, /, (, )}.
    """
    tokens = []
    pos = 0
    while pos < len(text):
        if text[pos].isspace():
            pos += 1
            continue
        match = TOKEN_REGEX.match(text, pos)
        if not match:
            raise SyntaxError(f"Lexical error: Unexpected character '{text[pos]}' at position {pos}")
        
        val = match.group(1)
        if re.fullmatch(r'[A-Za-z][A-Za-z0-9]*', val):
            ttype = 'ID'
        elif re.fullmatch(r'[0-9]+', val):
            ttype = 'NUM'
        elif val in ('+', '-', '*', '/', '(', ')'):
            ttype = val
        else:
            raise SyntaxError(f"Lexical error: Symbol '{val}' at position {pos} is not in terminal alphabet Sigma")
        
        tokens.append((ttype, val, pos))
        pos = match.end()
    return tokens


# ---------------------------------------------------------------------------
# 2. Parse Tree Data Structure
# ---------------------------------------------------------------------------

class ParseTreeNode:
    def __init__(self, symbol, value=None):
        self.symbol = symbol
        self.value = value
        self.children = []

    def add_child(self, child):
        self.children.append(child)
        return child

    def to_ascii_tree(self, prefix="", is_last=True):
        label = self.symbol
        if self.value is not None:
            label += f" ({self.value})"
        branch = "\\-- " if is_last else "+-- "
        res = prefix + branch + label + "\n"
        next_prefix = prefix + ("    " if is_last else "|   ")
        for i, child in enumerate(self.children):
            res += child.to_ascii_tree(next_prefix, i == len(self.children) - 1)
        return res


# ---------------------------------------------------------------------------
# 3. Recursive-Descent Parser Simulator
# ---------------------------------------------------------------------------

class ArithmeticParserSimulator:
    def __init__(self, expression_str):
        self.raw_text = expression_str
        self.tokens = []
        self.i = 0
        self.steps = []
        self.parse_tree = None
        self.status = "PENDING"
        self.error_message = ""

    def log_step(self, action, result):
        curr_token = self.peek()
        tok_repr = f"{curr_token[0]}({curr_token[1]})" if curr_token else "$"
        rem_repr = " ".join([t[1] for t in self.tokens[self.i:]]) or "$"
        self.steps.append({
            'step': len(self.steps) + 1,
            'action': action,
            'result': result,
            'token': tok_repr,
            'remaining': rem_repr
        })

    def peek(self):
        if self.i < len(self.tokens):
            return self.tokens[self.i]
        return None

    def take(self, expected_types=None):
        tok = self.peek()
        if tok is None:
            raise SyntaxError("Unexpected end of expression; factor or closing bracket expected")
        ttype, val, pos = tok
        if expected_types:
            if isinstance(expected_types, str):
                expected_types = [expected_types]
            if ttype not in expected_types:
                exp_str = " or ".join(expected_types)
                raise SyntaxError(f"Expected {exp_str} but found '{val}' at position {pos}")
        self.i += 1
        return tok

    def expression(self):
        # E -> E + T | E - T | T
        first_term = self.term()
        curr_e = ParseTreeNode("E")
        curr_e.add_child(first_term)

        while True:
            tok = self.peek()
            if tok and tok[0] in ('+', '-'):
                op = self.take(['+', '-'])
                op_char = op[1]
                self.log_step(f"Read '{op_char}' operator", f"{'Addition' if op_char == '+' else 'Subtraction'} operator accepted")
                next_term = self.term()
                new_e = ParseTreeNode("E")
                new_e.add_child(curr_e)
                new_e.add_child(ParseTreeNode(op_char))
                new_e.add_child(next_term)
                curr_e = new_e
            else:
                break
        return curr_e

    def term(self):
        # T -> T * F | T / F | F
        first_factor = self.factor()
        curr_t = ParseTreeNode("T")
        curr_t.add_child(first_factor)

        while True:
            tok = self.peek()
            if tok and tok[0] in ('*', '/'):
                op = self.take(['*', '/'])
                op_char = op[1]
                self.log_step(f"Read '{op_char}' and next factor", f"{'Multiplication' if op_char == '*' else 'Division'} operator accepted")
                next_factor = self.factor()
                new_t = ParseTreeNode("T")
                new_t.add_child(curr_t)
                new_t.add_child(ParseTreeNode(op_char))
                new_t.add_child(next_factor)
                curr_t = new_t
            else:
                break
        return curr_t

    def factor(self):
        # F -> ( E ) | ID | NUM
        tok = self.peek()
        if tok is None:
            raise SyntaxError("Factor expected, but reached end of input")
        
        ttype, val, pos = tok
        node = ParseTreeNode("F")

        if ttype == 'ID':
            self.take('ID')
            self.log_step("Read factor", f"ID({val}) accepted")
            id_node = ParseTreeNode("ID")
            id_node.add_child(ParseTreeNode(val))
            node.add_child(id_node)
            return node
        elif ttype == 'NUM':
            self.take('NUM')
            self.log_step("Read factor", f"NUM({val}) accepted")
            num_node = ParseTreeNode("NUM")
            num_node.add_child(ParseTreeNode(val))
            node.add_child(num_node)
            return node
        elif ttype == '(':
            self.take('(')
            self.log_step("Read '('", "Left parenthesis '(' accepted")
            node.add_child(ParseTreeNode("("))
            inner_e = self.expression()
            node.add_child(inner_e)
            self.take(')')
            self.log_step("Read ')'", "Right parenthesis ')' matched")
            node.add_child(ParseTreeNode(")"))
            return node
        else:
            raise SyntaxError(f"Factor expected (ID, NUM, or '('), but found '{val}' at position {pos}")

    def parse(self):
        try:
            self.tokens = tokenize(self.raw_text)
            if not self.tokens:
                raise SyntaxError("Empty expression")
            
            self.parse_tree = self.expression()

            if self.peek() is not None:
                extra = self.peek()
                raise SyntaxError(f"Extra input after valid expression: '{extra[1]}' at position {extra[2]}")

            self.log_step("Check end of input", "All tokens consumed")
            self.log_step("Final status", "ACCEPT: Valid arithmetic expression")
            self.status = "ACCEPT"
            return True, "ACCEPT"
        except SyntaxError as e:
            self.status = "REJECT"
            self.error_message = str(e)
            self.log_step("Parser stopped on error", f"REJECT: {str(e)}")
            return False, f"REJECT: {str(e)}"

    def get_leftmost_derivation(self):
        if not self.parse_tree or self.status != "ACCEPT":
            return []
        
        current = [self.parse_tree]
        steps = [(" ".join(n.symbol for n in current), "Start symbol E")]

        # Phase 1: Expand non-terminals E, T, F
        while True:
            idx = -1
            for i, n in enumerate(current):
                if n.symbol in ("E", "T", "F"):
                    idx = i
                    break
            if idx == -1:
                break
            target = current[idx]
            rule = f"{target.symbol} -> {' '.join(c.symbol for c in target.children)}"
            current = current[:idx] + target.children + current[idx+1:]
            steps.append((" ".join(n.symbol for n in current), rule))

        # Phase 2: Expand ID and NUM to concrete terminal lexemes
        while True:
            idx = -1
            for i, n in enumerate(current):
                if n.symbol in ("ID", "NUM") and n.children:
                    idx = i
                    break
            if idx == -1:
                break
            target = current[idx]
            val = target.children[0].symbol
            rule = f"{target.symbol} -> {val}"
            current = current[:idx] + target.children + current[idx+1:]
            steps.append((" ".join(n.symbol for n in current), rule))

        return steps


# ---------------------------------------------------------------------------
# 4. Simulation Display Utilities
# ---------------------------------------------------------------------------

def display_simulation_report(expr_str):
    print("=" * 80)
    print(f"INPUT EXPRESSION: '{expr_str}'")
    print("=" * 80)
    sim = ArithmeticParserSimulator(expr_str)
    success, msg = sim.parse()

    print(f"STATUS: {sim.status}")
    if not success:
        print(f"REASON: {sim.error_message}")
    print()

    print("--- PARSER SIMULATION STEPS (Ref: Chapter 6, Tables 6.2 & 6.3) ---")
    print(f"{'Step':<6} | {'Parser Action':<35} | {'Result':<32}")
    print("-" * 80)
    for s in sim.steps:
        print(f"{s['step']:<6} | {s['action']:<35} | {s['result']:<32}")
    print("-" * 80)
    print()

    if success and sim.parse_tree:
        print("--- LEFTMOST DERIVATION (Ref: Section 5.4) ---")
        deriv_steps = sim.get_leftmost_derivation()
        for i, (sentential, rule) in enumerate(deriv_steps):
            prefix = "     " if i == 0 else "  =>"
            print(f"{prefix} {sentential:<30} [{rule}]")
        print()

        print("--- PARSE TREE (Ref: Chapter 5, Figures 5.2 - 5.4) ---")
        print(sim.parse_tree.to_ascii_tree().strip())
        print()

    print("=" * 80)
    print()


# ---------------------------------------------------------------------------
# 5. Full 20 Test Case Verification Suite
# ---------------------------------------------------------------------------

REPORT_TEST_CASES = [
    # Table 7.1 Test Cases (1 to 14)
    (1, "a+b", "ACCEPT", "Simple addition"),
    (2, "8*3-2", "ACCEPT", "Precedence of * over -"),
    (3, "(a+b)/c", "ACCEPT", "Parenthesised expression"),
    (4, "x1 + 25 / y", "ACCEPT", "Identifier and number operands"),
    (5, "a + * b", "REJECT", "Missing operand after +"),
    (6, "(a+b", "REJECT", "Closing bracket missing"),
    (7, "a b", "REJECT", "Operator missing"),
    (8, "a / / b", "REJECT", "Consecutive operators"),
    (9, "(7-2)*(x+1)", "ACCEPT", "Nested grouped expressions"),
    (10, "a +", "REJECT", "Right operand missing"),
    (11, "10-3-2", "ACCEPT", "Left associativity"),
    (12, "((a))", "ACCEPT", "Repeated brackets"),
    (13, "a $ b", "REJECT", "Illegal character ($ not in Sigma)"),
    (14, "()", "REJECT", "Empty brackets"),
    # Appendix B Test Cases (15 to 20)
    (15, "15 + 4 * (x - 2)", "ACCEPT", "Parentheses and precedence"),
    (16, "(a+b)*(c-d)", "ACCEPT", "Two grouped expressions"),
    (17, "x/5 + y", "ACCEPT", "Division and addition"),
    (18, "a + (b * c", "REJECT", "Missing closing bracket"),
    (19, "*a + b", "REJECT", "Expression cannot start with *"),
    (20, "a + 4 5", "REJECT", "Two operands without an operator"),
]

def run_test_suite():
    print("=" * 85)
    print("COMPREHENSIVE TEST SUITE VERIFICATION (Tables 7.1 & B.1)")
    print("=" * 85)
    print(f"{'No.':<4} | {'Input Expression':<22} | {'Expected':<8} | {'Output':<8} | {'Status':<6} | {'Notes'}")
    print("-" * 85)
    
    passed_count = 0
    for num, expr, expected, note in REPORT_TEST_CASES:
        sim = ArithmeticParserSimulator(expr)
        sim.parse()
        result = sim.status
        is_pass = (result == expected)
        if is_pass:
            passed_count += 1
        status_str = "PASS" if is_pass else "FAIL"
        print(f"{num:<4} | {expr:<22} | {expected:<8} | {result:<8} | {status_str:<6} | {note}")

    print("-" * 85)
    print(f"Total Tests: {len(REPORT_TEST_CASES)} | Passed: {passed_count} | Failed: {len(REPORT_TEST_CASES) - passed_count}")
    print("=" * 85)
    print()


# ---------------------------------------------------------------------------
# 6. Main Entry Point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] in ("--interactive", "-i"):
        print("\nCFG PARSER LAB — Interactive Python CLI (type 'exit' or 'quit' to stop)\n")
        while True:
            try:
                user_expr = input("expr> ").strip()
            except (EOFError, KeyboardInterrupt):
                print("\nExiting.")
                break
            if not user_expr:
                continue
            if user_expr.lower() in ("exit", "quit", "q"):
                break
            display_simulation_report(user_expr)
    elif len(sys.argv) > 1:
        # User passed expression from command line
        expr_arg = " ".join(sys.argv[1:])
        display_simulation_report(expr_arg)
    else:
        # Run standard demonstrations matching the report
        print("\n" + "#" * 80)
        print("  NCET CSE 24CST53 - ARITHMETIC EXPRESSION PARSER SIMULATION")
        print("#" * 80 + "\n")
        
        # 1. Verification test suite
        run_test_suite()

        # 2. Detailed simulation walk-through for a + b * 3 (Table 6.2 & Figure 5.2)
        print("\n>>> DEMONSTRATION 1: Valid Expression 'a + b * 3' (Table 6.2 & Figure 5.2)")
        display_simulation_report("a + b * 3")

        # 3. Detailed simulation walk-through for error case a + * b (Table 6.3)
        print("\n>>> DEMONSTRATION 2: Syntax Error Case 'a + * b' (Table 6.3)")
        display_simulation_report("a + * b")

        # 4. Detailed simulation walk-through for left associativity 10 - 3 - 2 (Figure 5.4)
        print("\n>>> DEMONSTRATION 3: Left-Associativity Case '10 - 3 - 2' (Figure 5.4)")
        display_simulation_report("10 - 3 - 2")

        # 5. Detailed simulation walk-through for nested grouped expression (a + 2) / b (Figure 5.3)
        print("\n>>> DEMONSTRATION 4: Nested Parenthesised Case '(a + 2) / b' (Figure 5.3)")
        display_simulation_report("(a + 2) / b")

