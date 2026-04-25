import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import { useCart } from '../../hooks/useCart';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const { user } = useSelector(s => s.auth);
  const { count } = useCart();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setMenuOpen(false); setDropOpen(false); }, [location]);

  const handleLogout = () => { dispatch(logout()); navigate('/'); };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/events', label: 'Discover' },
    { to: '/my-tickets', label: 'My Tickets' },
  ];

  return (
    <nav style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: scrolled ? '14px 48px' : '20px 48px',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0,
      background: 'rgba(8,8,8,0.9)',
      backdropFilter: 'blur(20px)',
      zIndex: 1000,
      boxShadow: scrolled ? '0 4px 40px rgba(0,0,0,0.7)' : 'none',
      transition: 'padding 0.3s, box-shadow 0.3s',
    }}>
      {/* Logo */}
      <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: 26, letterSpacing: 4, color: 'var(--accent)', flexShrink: 0 }}>
        TICKET<span style={{ color: 'var(--accent2)' }}>WAVE</span>
      </Link>

      {/* Center links */}
      <ul style={{ display: 'flex', gap: 36, listStyle: 'none', margin: '0 auto' }}>
        {navLinks.map(l => (
          <li key={l.to}>
            <Link to={l.to} style={{
              color: location.pathname === l.to ? 'var(--text)' : 'var(--muted)',
              fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase',
              fontWeight: 500, transition: 'color 0.2s',
            }}
              onMouseEnter={e => e.target.style.color = 'var(--text)'}
              onMouseLeave={e => e.target.style.color = location.pathname === l.to ? 'var(--text)' : 'var(--muted)'}
            >{l.label}</Link>
          </li>
        ))}
        {(user?.role === 'organizer' || user?.role === 'admin') && (
          <li>
            <Link to="/organizer" style={{
              color: location.pathname === '/organizer' ? 'var(--accent)' : 'var(--muted)',
              fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 500, transition: 'color 0.2s',
            }}>Organizer</Link>
          </li>
        )}
        {user?.role === 'admin' && (
          <li>
            <Link to="/admin" style={{
              color: location.pathname === '/admin' ? 'var(--accent2)' : 'var(--muted)',
              fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 500,
            }}>Admin</Link>
          </li>
        )}
      </ul>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        <Link to="/checkout" style={{
          position: 'relative', background: 'transparent',
          border: '1px solid var(--border)', color: 'var(--text)',
          padding: '8px 18px', fontSize: 13, letterSpacing: '1px',
          display: 'flex', alignItems: 'center', gap: 6, transition: 'border-color 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          🎟️ Cart
          {count > 0 && (
            <span style={{
              background: 'var(--accent2)', color: '#fff', fontSize: 10, fontWeight: 700,
              width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{count}</span>
          )}
        </Link>

        {user ? (
          <div style={{ position: 'relative' }}>
            <button onClick={() => setDropOpen(!dropOpen)} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'var(--surface)', border: '1px solid var(--border)',
              color: 'var(--text)', padding: '8px 16px', fontSize: 13,
              letterSpacing: '0.5px', cursor: 'pointer', transition: 'border-color 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <span style={{
                width: 22, height: 22, borderRadius: '50%',
                background: 'linear-gradient(135deg,var(--accent),var(--accent2))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, color: '#000',
              }}>{user.name?.[0]?.toUpperCase()}</span>
              {user.name?.split(' ')[0]}
            </button>
            {dropOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0, minWidth: 190,
                background: 'var(--card)', border: '1px solid var(--border)',
                padding: 8, boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
                animation: 'fadeIn 0.15s ease',
              }}>
                {[
                  { to: '/profile', label: 'My Profile' },
                  { to: '/my-tickets', label: 'My Tickets' },
                ].map(item => (
                  <Link key={item.to} to={item.to} style={{
                    display: 'block', padding: '10px 14px', fontSize: 13,
                    color: 'var(--muted)', transition: 'color 0.15s',
                    letterSpacing: '0.5px',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'var(--surface)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted)'; e.currentTarget.style.background = 'transparent'; }}
                  >{item.label}</Link>
                ))}
                <div style={{ height: 1, background: 'var(--border)', margin: '6px 0' }} />
                <button onClick={handleLogout} style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '10px 14px', fontSize: 13, color: 'var(--accent2)',
                  background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.5px',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,60,110,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >Sign Out</button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => navigate('/login')} style={{
            background: 'var(--accent)', color: '#000', border: 'none',
            padding: '10px 24px', fontWeight: 700, fontSize: 12,
            letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.target.style.background = '#fff'; }}
            onMouseLeave={e => { e.target.style.background = 'var(--accent)'; }}
          >Sign In</button>
        )}
      </div>
    </nav>
  );
}
