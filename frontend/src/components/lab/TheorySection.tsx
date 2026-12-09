// src/components/lab/TheorySection.tsx
import React from 'react';

export const TheorySection: React.FC = () => {
  return (
    <section className="pin-card" id="theory">
      <div className="pin-card-head">
        <div>
          <h2 className="pin-card-title">About Project &amp; Report Reference</h2>
          <p className="pin-card-sub">
            NCET 24CST53 (CCE-1) • Scope, Worked Derivations, Appendix A Python Reference, and Team Credits.
          </p>
        </div>
        <span className="op-badge op-epsilon">Academic Year 2026–27</span>
      </div>

      <div>
        <details className="pin-details" open>
          <summary>
            <span>01 / About Project, Supported Language &amp; Scope</span>
            <span className="muted">+</span>
          </summary>
          <div className="pin-details-body">
            <p>
              <strong>Project Title:</strong> Development of a Context-Free Grammar for an
              Arithmetic Expression Parser.
              <br />
              <strong>Objective:</strong> Develop a formal CFG for a simplified arithmetic language
              and implement a recursive-descent parser that verifies whether an input expression
              follows valid syntax.
              <br />
              <strong>Scope:</strong> Syntax recognition only (no numerical evaluation).
              <br />
              <strong>Technologies:</strong> React, TypeScript, Vite, Tailwind CSS, Framer Motion,
              and Lucide React implementing Python recursive-descent parsing concepts interactively.
            </p>
            <pre className="pin-code-block">
{`SUPPORTED LANGUAGE (Σ = { ID, NUM, +, -, *, /, (, ) }):
  • Identifiers (ID): [A-Za-z][A-Za-z0-9]*  (e.g., a, total, x2)
  • Non-negative integers (NUM): [0-9]+      (e.g., 0, 7, 125)
  • Binary operators: +, -, *, /  &  Balanced parentheses: ( )

OUT OF SCOPE (EXCLUDED / REJECTED):
  • Unary operators (-a, +5)       • Decimal values (3.14)
  • Exponentiation (^)             • Function calls & assignment statements
  • Type checking                  • Actual arithmetic calculation`}
            </pre>
          </div>
        </details>

        <details className="pin-details">
          <summary>
            <span>02 / Worked Leftmost Derivations (Section 5.4)</span>
            <span className="muted">+</span>
          </summary>
          <div className="pin-details-body">
            <p>
              Every valid expression has a unique leftmost derivation and parse tree, proving the
              grammar is unambiguous.
            </p>
            <pre className="pin-code-block">
{`Example 1 (a + b * 3):
  E ⇒ E + T ⇒ T + T ⇒ F + T ⇒ ID + T ⇒ ID + T * F ⇒ ID + F * F ⇒ ID + ID * F ⇒ ID + ID * NUM ⇒ a + b * 3

Example 2 ((a + 2) / b):
  E ⇒ T ⇒ T / F ⇒ F / F ⇒ ( E ) / F ⇒ ( E + T ) / F ⇒ ( T + T ) / F ⇒ ( F + T ) / F ⇒ ( ID + T ) / F ⇒ ( ID + F ) / F ⇒ ( ID + NUM ) / F ⇒ ( ID + NUM ) / ID ⇒ ( a + 2 ) / b

Example 3 (10 - 3 - 2):
  E ⇒ E - T ⇒ E - T - T ⇒ T - T - T ⇒ F - T - T ⇒ NUM - T - T ⇒ NUM - F - T ⇒ NUM - NUM - T ⇒ NUM - NUM - F ⇒ NUM - NUM - NUM ⇒ 10 - 3 - 2`}
            </pre>
          </div>
        </details>

        <details className="pin-details">
          <summary>
            <span>03 / Appendix A: Python 3 Recursive-Descent Reference</span>
            <span className="muted">+</span>
          </summary>
          <div className="pin-details-body">
            <pre className="pin-code-block" style={{ marginTop: 0 }}>
{`import re

TOKEN = re.compile(r'\\s*([A-Za-z][A-Za-z0-9]*|[0-9]+|[()+*/-])')

def tokenize(text):
    tokens, pos, text = [], 0, text.rstrip()
    while pos < len(text):
        match = TOKEN.match(text, pos)
        if not match:
            raise SyntaxError("Invalid character")
        tokens.append(match.group(1))
        pos = match.end()
    return tokens`}
            </pre>
          </div>
        </details>

        <details className="pin-details" style={{ marginBottom: 0 }}>
          <summary>
            <span>04 / Institution, Guide &amp; Team Credits</span>
            <span className="muted">+</span>
          </summary>
          <div className="pin-details-body">
            <p>
              <strong>Institution:</strong> Nagarjuna College of Engineering and Technology (An
              Autonomous College under VTU, Belagavi), Dept. of CSE, Bengaluru – 562164.
              <br />
              <strong>Guide:</strong> Dr. Gopinath A R (Professor &amp; Head, Dept. of CSE, NCET).
              <br />
              <strong>Submitted by:</strong> Rafsha SM (1NC24CS170), Rajeshwari (1NC24CS171),
              Rakshitha (1NC24CS172), Rashid Bhat (1NC24CS174).
            </p>
          </div>
        </details>
      </div>
    </section>
  );
};
