// src/components/lab/IdeaSection.tsx
import React from 'react';
import { motion } from 'framer-motion';

export const IdeaSection: React.FC = () => {
  const cards = [
    {
      badge: '01 / Precedence',
      title: 'Stratified Levels: E, T, F',
      body: 'Separating addition/subtraction into Expression (E), multiplication/division into Term (T), and identifiers, numbers, or parentheses into Factor (F) guarantees * and / bind tighter than + and -.',
      code: 'E → E + T | E - T | T   //   T → T * F | T / F | F',
    },
    {
      badge: '02 / Left Associativity',
      title: 'Left Recursion Removal',
      body: 'Left-recursive rules group 10 - 3 - 2 as (10 - 3) - 2. To prevent infinite loops in top-down recursive descent, direct left recursion is transformed using helper tails E′ and T′.',
      code: "E → T E' ,  E' → + T E' | - T E' | ε",
    },
    {
      badge: '03 / Determinism',
      title: '1-Token LL(1) Lookahead',
      body: 'Because the FIRST sets of all alternatives are disjoint and FIRST ∩ FOLLOW = ∅ for nullable tails, the parser picks the exact rule deterministically and explains every syntax error.',
      code: '(E, a + b * 3, $) ⊢* (ACCEPT, $, Z0)',
    },
  ];

  return (
    <section id="work">
      <div className="pin-masonry-3">
        {cards.map((c, idx) => (
          <motion.div
            key={c.badge}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.25, delay: idx * 0.06 }}
            className="pin-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div>
              <span className="op-badge op-init">{c.badge}</span>
              <h3 style={{ margin: '12px 0 8px', fontSize: 18, fontWeight: 800 }}>
                {c.title}
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
                {c.body}
              </p>
            </div>
            <div className="pin-code-block" style={{ marginTop: 0, padding: '10px 12px' }}>
              {c.code}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
