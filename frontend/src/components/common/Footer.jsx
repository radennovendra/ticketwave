import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', padding: '60px 48px 32px', marginTop: 80 }}>
      <div style={{ display: 'flex', gap: 80, marginBottom: 48, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, maxWidth: 280 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, letterSpacing: 4, marginBottom: 16 }}>
            TICKET<span style={{ color: 'var(--accent2)' }}>WAVE</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7, fontWeight: 300 }}>
            Feel the live energy. Discover concerts, festivals, and live events — all in one place.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 64, flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {[
            { title: 'Explore', links: [{ to: '/events', label: 'All Events' }, { to: '/events?category=music', label: 'Music' }, { to: '/events?category=sports', label: 'Sports' }, { to: '/events?category=tech', label: 'Tech' }] },
            { title: 'Account', links: [{ to: '/my-tickets', label: 'My Tickets' }, { to: '/checkout', label: 'Cart' }, { to: '/login', label: 'Sign In' }, { to: '/register', label: 'Register' }] },
            { title: 'Organizers', links: [{ to: '/organizer', label: 'Dashboard' }, { to: '/register', label: 'List an Event' }] },
          ].map(col => (
            <div key={col.title} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700, marginBottom: 4 }}>{col.title}</div>
              {col.links.map(l => (
                <Link key={l.to} to={l.to} style={{ fontSize: 13, color: 'var(--muted)', transition: 'color 0.2s' }}
                  onMouseEnter={e => e.target.style.color = 'var(--text)'}
                  onMouseLeave={e => e.target.style.color = 'var(--muted)'}
                >{l.label}</Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 28, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontSize: 12, color: 'var(--muted2)', letterSpacing: 1 }}>© 2026 TICKETWAVE. All rights reserved.</div>
        <div style={{ display: 'flex', gap: 28 }}>
          {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(t => (
            <a key={t} href="#" style={{ fontSize: 11, color: 'var(--muted2)', letterSpacing: 1, transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--muted)'}
              onMouseLeave={e => e.target.style.color = 'var(--muted2)'}
            >{t}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
