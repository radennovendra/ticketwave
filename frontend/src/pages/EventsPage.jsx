import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { eventsAPI } from '../utils/api';
import EventCard from '../components/events/EventCard';

const CATEGORIES = ['all', 'music', 'sports', 'arts', 'food', 'tech', 'business', 'comedy', 'film', 'other'];

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [page, setPage] = useState(1);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (search) params.search = search;
      if (category && category !== 'all') params.category = category;
      if (searchParams.get('featured')) params.featured = true;
      const res = await eventsAPI.getAll(params);
      setEvents(res.data.events);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [search, category, page, searchParams]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleCategory = (cat) => {
    setCategory(cat); setPage(1);
    const p = new URLSearchParams(searchParams);
    if (cat === 'all') p.delete('category'); else p.set('category', cat);
    setSearchParams(p);
  };

  return (
    <div style={{ padding: '60px 48px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px,8vw,96px)', letterSpacing: '2px', lineHeight: 0.95 }}>
          {searchParams.get('featured') ? <>FEATURED<br /><span style={{ color: 'var(--accent)' }}>EVENTS</span></> : <>ALL<br /><span style={{ color: 'var(--accent)' }}>EVENTS</span></>}
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 12, fontSize: 14, letterSpacing: '1px' }}>{pagination.total || 0} events available</p>
      </div>

      {/* Search */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', maxWidth: 640, marginBottom: 32 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && setPage(1)}
          placeholder="Search events, artists, venues..."
          style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 14, padding: '16px 20px', flex: 1 }}
        />
        {search && (
          <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: 'var(--muted)', padding: '0 14px', fontSize: 18, cursor: 'pointer' }}>×</button>
        )}
        <button onClick={() => setPage(1)} style={{ background: 'var(--accent2)', color: '#fff', border: 'none', padding: '16px 24px', fontWeight: 700, fontSize: 12, letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap', transition: 'background 0.2s' }}>Search</button>
      </div>

      {/* Category pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 40, flexWrap: 'wrap' }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => handleCategory(cat)} style={{
            background: category === cat ? 'var(--accent)' : 'transparent',
            border: `1px solid ${category === cat ? 'var(--accent)' : 'var(--border)'}`,
            color: category === cat ? '#000' : 'var(--muted)',
            padding: '8px 20px', fontSize: 12, letterSpacing: '1.5px', textTransform: 'uppercase',
            transition: 'all 0.2s', fontWeight: category === cat ? 700 : 400, cursor: 'pointer',
          }}>{cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}</button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1px', background: 'var(--border)', border: '1px solid var(--border)' }}>
          {[1,2,3,4,5,6,7,8,9].map(i => <div key={i} style={{ height: 340 }} className="skeleton" />)}
        </div>
      ) : events.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🎭</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, marginBottom: 8 }}>No events found</div>
          <p>Try adjusting your search or browse other categories</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1px', background: 'var(--border)', border: '1px solid var(--border)' }}>
          {events.map(ev => <EventCard key={ev._id} event={ev} />)}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48 }}>
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', color: page === 1 ? 'var(--muted2)' : 'var(--muted)', cursor: page === 1 ? 'not-allowed' : 'pointer', fontSize: 12, letterSpacing: '1px', textTransform: 'uppercase' }}>← Prev</button>
          {[...Array(pagination.pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i+1)} style={{
              width: 40, height: 40, border: 'none', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-display)', letterSpacing: '1px',
              background: page === i+1 ? 'var(--accent)' : 'transparent',
              color: page === i+1 ? '#000' : 'var(--muted)',
              outline: page !== i+1 ? '1px solid var(--border)' : 'none',
            }}>{i+1}</button>
          ))}
          <button onClick={() => setPage(p => Math.min(pagination.pages, p+1))} disabled={page === pagination.pages} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', color: page === pagination.pages ? 'var(--muted2)' : 'var(--muted)', cursor: page === pagination.pages ? 'not-allowed' : 'pointer', fontSize: 12, letterSpacing: '1px', textTransform: 'uppercase' }}>Next →</button>
        </div>
      )}
    </div>
  );
}
