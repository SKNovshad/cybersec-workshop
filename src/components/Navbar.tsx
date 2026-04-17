import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { label: 'Home', path: '/', icon: '🏠' },
  { label: 'A: Networking', path: '/section-a', icon: '🌐' },
  { label: 'B: Switching', path: '/section-b', icon: '🔀' },
  { label: 'C: Transport', path: '/section-c', icon: '📡' },
  { label: 'D: Security', path: '/section-d', icon: '🔒' },
  { label: 'E: Defenses', path: '/section-e', icon: '🛡️' },
  { label: 'Quiz', path: '/quiz', icon: '🎯', badge: '10Q' },
  { label: 'Cheat Sheet', path: '/cheatsheet', icon: '📋' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [, setMobileOpen] = useState(false);

  return (
    <nav className="navbar">
      <a className="nav-logo" href="/" onClick={e => { e.preventDefault(); navigate('/'); }}>
        <span style={{ fontSize: '1.5rem' }}>⚡</span>
        <span className="nav-logo-text">CYBERNET ACADEMY</span>
      </a>

      <ul className="nav-links">
        {navItems.map(item => (
          <li key={item.path}>
            <button
              id={`nav-${item.path.replace(/\//g, '').replace(/-/g, '_') || 'home'}`}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          </li>
        ))}
      </ul>

      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(o => !o)}
        style={{
          display: 'none',
          background: 'none',
          border: 'none',
          color: 'var(--accent-cyan)',
          fontSize: '1.5rem',
          cursor: 'pointer',
        }}
        className="mobile-menu-btn"
        aria-label="Toggle menu"
      >
        ☰
      </button>
    </nav>
  );
}
