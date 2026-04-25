import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { formatPrice } from '../../utils/formatPrice';

const GENRE_COLORS = {
  music: 'linear-gradient(135deg,#1a0a2e,#3d0f6e)',
  sports: 'linear-gradient(135deg,#0d1f0d,#0a3d1f)',
  tech: 'linear-gradient(135deg,#080d1a,#0f1f3d)',
  food: 'linear-gradient(135deg,#1a1200,#3d2c00)',
  arts: 'linear-gradient(135deg,#150a20,#2d1a3d)',
  comedy: 'linear-gradient(135deg,#1a0d0a,#3d1a0f)',
  business: 'linear-gradient(135deg,#0a0f1a,#1a2340)',
  film: 'linear-gradient(135deg,#1f0a0a,#3d0f0f)',
  other: 'linear-gradient(135deg,#111,#222)',
};
const GENRE_EMOJI = {
  music:'🎸', sports:'🏆', tech:'💻', food:'🍜', arts:'🎨', comedy:'🎤', business:'💼', film:'🎬', other:'🎪',
};

const getMinPrice = (ticketTypes) => {
  if (!ticketTypes?.length) return null;
  const prices = ticketTypes.map(t => t.price).filter(p => p >= 0);
  return prices.length ? Math.min(...prices) : null;
};

export default function EventCard({ event, featured = false }) {
  const minPrice = getMinPrice(event.ticketTypes);
  const totalSold = event.ticketTypes?.reduce((s, t) => s + (t.sold || 0), 0) || 0;
  const totalCap  = event.ticketTypes?.reduce((s, t) => s + t.quantity, 0) || 0;
  const soldOut   = totalCap > 0 && totalSold >= totalCap;
  const gradient  = GENRE_COLORS[event.category] || GENRE_COLORS.other;
  const emoji     = GENRE_EMOJI[event.category] || '🎪';

  return (
    <Link to={`/events/${event._id}`} style={{
      display: 'flex', flexDirection: featured ? 'row' : 'column',
      background: 'var(--card)', cursor: 'pointer',
      transition: 'background 0.2s', textDecoration: 'none',
      position: 'relative', overflow: 'hidden',
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
      onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
    >
      {/* Image / gradient area */}
      <div style={{
        height: featured ? 'auto' : 210,
        width: featured ? 300 : '100%',
        flexShrink: 0,
        position: 'relative', overflow: 'hidden',
      }}>
        {event.image ? (
          <img src={event.image} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s ease' }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          />
        ) : (
          <div style={{
            width: '100%', height: featured ? '100%' : 210, minHeight: featured ? 200 : 210,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: gradient, fontSize: featured ? 96 : 72, transition: 'transform 0.45s ease',
          }}>{emoji}</div>
        )}
        {/* Overlay on hover */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg,rgba(232,255,71,0.08),rgba(255,60,110,0.08))',
          opacity: 0, transition: 'opacity 0.3s', pointerEvents: 'none',
        }} />
        {/* Genre badge */}
        <div style={{
          position: 'absolute', top: 12, left: 12,
          background: 'rgba(0,0,0,0.72)', border: '1px solid rgba(255,255,255,0.1)',
          fontSize: 10, letterSpacing: '2px', textTransform: 'uppercase',
          padding: '4px 10px', color: 'var(--accent)', backdropFilter: 'blur(4px)', zIndex: 2,
        }}>{event.category}</div>
        {soldOut && (
          <div style={{
            position: 'absolute', top: 12, right: 12,
            background: 'var(--accent2)', fontSize: 10, fontWeight: 700,
            letterSpacing: '2px', textTransform: 'uppercase', padding: '4px 10px', color: '#fff', zIndex: 2,
          }}>SOLD OUT</div>
        )}
        {event.isFeatured && !soldOut && (
          <div style={{
            position: 'absolute', top: 12, right: 12,
            background: 'rgba(232,255,71,0.15)', border: '1px solid rgba(232,255,71,0.3)',
            fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
            padding: '4px 10px', color: 'var(--accent)', backdropFilter: 'blur(4px)', zIndex: 2,
          }}>FEATURED</div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent2)', marginBottom: 8 }}>
          {event.startDate ? format(new Date(event.startDate), 'EEE, dd MMM yyyy · HH:mm') : '—'}
        </div>
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: featured ? 40 : 28,
          letterSpacing: '1px', lineHeight: 1, marginBottom: 6,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>{event.title}</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16, flex: 1 }}>
          📍 {event.venue?.name} · {event.venue?.city}
        </div>
        {featured && event.description && (
          <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.65, marginBottom: 16 }}>
            {event.description.slice(0, 120)}...
          </div>
        )}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 'auto',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'var(--accent)' }}>
            <small style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', fontWeight: 400 }}>From</small>
            {minPrice !== null ? formatPrice(minPrice) : 'Free'}
          </div>
          <div style={{
            background: 'transparent', border: `1px solid ${soldOut ? 'var(--muted2)' : 'var(--accent)'}`,
            color: soldOut ? 'var(--muted)' : 'var(--accent)',
            padding: '9px 20px', fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase',
            cursor: soldOut ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { if (!soldOut) { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#000'; }}}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = soldOut ? 'var(--muted)' : 'var(--accent)'; }}
          >{soldOut ? 'Sold Out' : 'Get Tickets'}</div>
        </div>
      </div>
    </Link>
  );
}
