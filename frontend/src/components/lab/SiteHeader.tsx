// src/components/lab/SiteHeader.tsx
import React, { useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';

export type HeaderStatus = 'READY' | 'PARSING' | 'ACCEPTED' | 'REJECTED';

interface SiteHeaderProps {
  theme: 'ivory' | 'dark';
  toggleTheme: () => void;
  status: HeaderStatus;
  searchValue: string;
  onQuickParse: (expr: string) => void;
  activeNav: string;
  onJumpSection: (sectionId: string, subView?: 'automaton' | 'tree') => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  theme,
  toggleTheme,
  status,
  searchValue,
  onQuickParse,
  activeNav,
  onJumpSection,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState(searchValue);

  const getStatusClass = () => {
    switch (status) {
      case 'ACCEPTED':
        return 'accepted';
      case 'REJECTED':
        return 'rejected';
      case 'PARSING':
        return 'parsing';
      case 'READY':
      default:
        return 'ready';
    }
  };

  const navLinks = [
    { id: 'home', label: 'Overview' },
    { id: 'studio', label: 'Live Parser', subView: 'automaton' as const },
    { id: 'step-panel', label: 'Step Mode', subView: 'automaton' as const },
    { id: 'studio', label: 'Parse Tree', subView: 'tree' as const, key: 'tree' },
    { id: 'grammar', label: 'Grammar' },
    { id: 'precedence', label: 'Precedence' },
    { id: 'tests', label: 'Tests (14)' },
    { id: 'theory', label: 'About' },
  ];

  const handleNavClick = (id: string, subView?: 'automaton' | 'tree') => {
    setMenuOpen(false);
    onJumpSection(id, subView);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header className="pin-header">
        <a
          href="#home"
          className="pin-brand"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
        >
          <span className="pin-logo">G</span>
          <div>
            <div className="pin-brand-title">CFG PARSER LAB</div>
            <div className="pin-brand-sub">Interactive Context-Free Grammar Simulation</div>
          </div>
        </a>

        <nav className="pin-nav" aria-label="Main navigation">
          {navLinks.map((item) => {
            const itemKey = item.key || item.id;
            const isActive = activeNav === itemKey;
            return (
              <button
                type="button"
                key={item.label}
                onClick={() => handleNavClick(item.id, item.subView)}
                className={`pin-nav-pill ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Iconic Pinterest Pill Search / Quick Expression Bar */}
        <form
          className="pin-search-wrap"
          onSubmit={(e) => {
            e.preventDefault();
            onQuickParse(draft);
          }}
        >
          <Search size={16} className="pin-search-icon" />
          <input
            type="text"
            className="pin-search-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search or parse expression, e.g. (a + 2) / b"
            aria-label="Quick expression search and parse"
          />
          <button type="submit" className="pin-search-run">
            Parse
          </button>
        </form>

        <div className="pin-header-actions">
          <span className={`status-pill ${getStatusClass()}`} aria-live="polite">
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: 'currentColor',
              }}
            />
            {status}
          </span>

          <button
            type="button"
            className="pin-icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Pinboard' : 'Switch to Dark Pinboard'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            className="pin-icon-btn pin-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          style={{
            position: 'sticky',
            top: 78,
            zIndex: 95,
            background: 'var(--panel-bg)',
            borderBottom: '1px solid var(--line)',
            padding: '12px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {navLinks.map((item) => (
            <button
              type="button"
              key={item.label}
              onClick={() => handleNavClick(item.id, item.subView)}
              className="pin-btn-soft"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
};
