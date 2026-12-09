// src/components/lab/SiteFooter.tsx
import React from 'react';

export const SiteFooter: React.FC = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--line)',
        background: 'var(--bg-soft)',
        padding: '28px 24px',
      }}
    >
      <div
        style={{
          maxWidth: 1440,
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          fontSize: 12,
          color: 'var(--muted)',
        }}
      >
        <div>
          <strong style={{ color: 'var(--ink)' }}>CFG PARSER LAB</strong> &bull; Course 24CST53
          (CCE-1) &bull; Nagarjuna College of Engineering and Technology (NCET)
        </div>
        <div>
          Guide: Dr. Gopinath A R &bull; Rafsha SM, Rajeshwari, Rakshitha, Rashid Bhat
        </div>
      </div>
    </footer>
  );
};
