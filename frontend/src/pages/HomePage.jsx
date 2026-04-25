import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventsAPI } from '../utils/api';
import EventCard from '../components/events/EventCard';

const GENRES = ['All', 'Music', 'Sports', 'Tech', 'Food', 'Arts', 'Comedy', 'Film'];

export default function HomePage() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGenre, setActiveGenre] = useState('All');
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('All Cities');

  useEffect(() => {
    (async () => {
      try {
        const [featRes, allRes] = await Promise.all([
          eventsAPI.getAll({ featured: true, limit: 1 }),
          eventsAPI.getAll({ limit: 12 }),
        ]);
        setFeatured(featRes.data.events?.[0] || null);
        setEvents(allRes.data.events || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const filtered = activeGenre === 'All'
    ? events.filter(e => !e.isFeatured)
    : events.filter(e => !e.isFeatured && e.category === activeGenre.toLowerCase());

  return (
    <div>
      {/* ── HERO ── */}
      <section style={{ padding: '80px 48px 60px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 600, height: 600, background: 'radial-gradient(circle,rgba(232,255,71,0.07) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, left: '20%', width: 400, height: 400, background: 'radial-gradient(circle,rgba(255,60,110,0.06) 0%,transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--surface)', border: '1px solid var(--border)', padding: '6px 14px', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 24 }}>
          <span style={{ width: 6, height: 6, background: 'var(--accent2)', borderRadius: '50%', animation: 'pulse 1.5s infinite', flexShrink: 0 }} />
          Live Now — Events Happening Soon
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(72px,10vw,140px)', lineHeight: 0.92, letterSpacing: '2px', maxWidth: 900, animation: 'fadeUp 0.8s ease both' }}>
          FEEL THE<br /><em style={{ fontStyle: 'normal', color: 'transparent', WebkitTextStroke: '1.5px var(--accent)' }}>LIVE</em><br />ENERGY
        </h1>
        <p style={{ marginTop: 28, maxWidth: 480, color: 'var(--muted)', fontSize: 15, lineHeight: 1.75, fontWeight: 300, animation: 'fadeUp 0.8s 0.1s ease both' }}>
          Discover concerts, festivals, and live shows near you. Secure your spot before the crowd does.
        </p>

        <div style={{ marginTop: 40, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', animation: 'fadeUp 0.8s 0.2s ease both' }}>
          <button onClick={() => navigate('/events')} style={{
            background: 'var(--accent)', color: '#000', border: 'none',
            padding: '16px 40px', fontWeight: 700, fontSize: 14, letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.target.style.background = '#fff'; e.target.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.target.style.background = 'var(--accent)'; e.target.style.transform = 'translateY(0)'; }}
          >Browse Events</button>
          <button onClick={() => navigate('/register')} style={{
            background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)',
            padding: '16px 32px', fontSize: 14, transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--text)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >List Your Event →</button>
        </div>

        <div style={{ display: 'flex', gap: 48, marginTop: 64, paddingTop: 48, borderTop: '1px solid var(--border)', animation: 'fadeUp 0.8s 0.3s ease both', flexWrap: 'wrap' }}>
          {[{ val: '4.2K', label: 'Events Monthly' }, { val: '890K', label: 'Tickets Sold' }, { val: '340+', label: 'Venues' }].map(s => (
            <div key={s.label}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: 'var(--accent)', letterSpacing: '1px' }}>{s.val}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '2px', textTransform: 'uppercase', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SEARCH ── */}
      <section style={{ padding: '0 48px 64px' }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', maxWidth: 860 }}>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && navigate(`/events?search=${search}`)}
            placeholder="Artist, event, or venue..."
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 14, padding: '18px 20px', flex: 1 }}
          />
          <div style={{ width: 1, height: 24, background: 'var(--border)', flexShrink: 0 }} />
          <select value={city} onChange={e => setCity(e.target.value)} style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 14, padding: '18px 20px' }}>
            {['All Cities', 'Jakarta', 'Bandung', 'Bali', 'Surabaya', 'Yogyakarta'].map(c => <option key={c} value={c} style={{ background: '#111' }}>{c}</option>)}
          </select>
          <div style={{ width: 1, height: 24, background: 'var(--border)', flexShrink: 0 }} />
          <button onClick={() => navigate(`/events?search=${search}${city !== 'All Cities' ? `&city=${city}` : ''}`)} style={{
            background: 'var(--accent2)', color: '#fff', border: 'none',
            padding: '18px 28px', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase', transition: 'background 0.2s', whiteSpace: 'nowrap',
          }}
            onMouseEnter={e => e.target.style.background = '#ff5a87'}
            onMouseLeave={e => e.target.style.background = 'var(--accent2)'}
          >Search</button>
        </div>
      </section>

      {/* ── FEATURED ── */}
      {featured && (
        <section style={{ padding: '0 48px 72px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, letterSpacing: '2px', lineHeight: 1 }}>
              FEATURED<br /><span style={{ color: 'var(--accent2)' }}>EVENT</span>
            </div>
          </div>
          <EventCard event={featured} featured />
        </section>
      )}

      {/* ── HOT SHOWS ── */}
      <section style={{ padding: '0 48px 72px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, letterSpacing: '2px', lineHeight: 1 }}>
            HOT<br /><span style={{ color: 'var(--accent2)' }}>SHOWS</span>
          </div>
          <div onClick={() => navigate('/events')} style={{ color: 'var(--muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '2px', cursor: 'pointer', borderBottom: '1px solid var(--border)', paddingBottom: 2, transition: 'color 0.2s' }}
            onMouseEnter={e => e.target.style.color = 'var(--text)'}
            onMouseLeave={e => e.target.style.color = 'var(--muted)'}
          >See All Events</div>
        </div>

        {/* Genre filter */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' }}>
          {GENRES.map(g => (
            <button key={g} onClick={() => setActiveGenre(g)} style={{
              background: activeGenre === g ? 'var(--accent)' : 'transparent',
              border: `1px solid ${activeGenre === g ? 'var(--accent)' : 'var(--border)'}`,
              color: activeGenre === g ? '#000' : 'var(--muted)',
              padding: '8px 20px', fontSize: 12, letterSpacing: '1.5px',
              textTransform: 'uppercase', transition: 'all 0.2s', fontWeight: activeGenre === g ? 700 : 400,
            }}
              onMouseEnter={e => { if (activeGenre !== g) { e.currentTarget.style.borderColor = 'var(--text)'; e.currentTarget.style.color = 'var(--text)'; }}}
              onMouseLeave={e => { if (activeGenre !== g) { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)'; }}}
            >{g}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1px', background: 'var(--border)', border: '1px solid var(--border)' }}>
            {[1,2,3,4,5,6].map(i => <div key={i} style={{ height: 340 }} className="skeleton" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>🎵</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, marginBottom: 8 }}>No events found</div>
            <div style={{ fontSize: 14 }}>Try a different category</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1px', background: 'var(--border)', border: '1px solid var(--border)' }}>
            {filtered.slice(0, 6).map(ev => <EventCard key={ev._id} event={ev} />)}
          </div>
        )}
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '0 48px 80px' }}>
        <div style={{ border: '1px solid var(--border)', padding: '64px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -80, right: -80, width: 400, height: 400, background: 'radial-gradient(circle,rgba(232,255,71,0.06) 0%,transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px,6vw,80px)', letterSpacing: '3px', marginBottom: 16 }}>
            READY TO HOST<br /><span style={{ color: 'var(--accent)' }}>AN EVENT?</span>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 15, maxWidth: 420, margin: '0 auto 36px' }}>
            Join thousands of organizers using TicketWave to sell out their events fast.
          </p>
          <button onClick={() => navigate('/register')} style={{
            background: 'var(--accent)', color: '#000', border: 'none',
            padding: '16px 40px', fontWeight: 700, fontSize: 14, letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.target.style.background = '#fff'; e.target.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.target.style.background = 'var(--accent)'; e.target.style.transform = 'translateY(0)'; }}
          >Get Started for Free →</button>
        </div>
      </section>
    </div>
  );
}
