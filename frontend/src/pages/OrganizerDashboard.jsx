import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { eventsAPI } from '../utils/api';
import { formatPriceFull } from '../utils/formatPrice';
import { useToast } from '../hooks/useToast';

const STAT_STYLE = { background: 'var(--card)', border: '1px solid var(--border)', padding: '20px 24px' };

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const [form, setForm] = useState({
    title: '', description: '', shortDescription: '', category: 'music',
    image: '', startDate: '', endDate: '', status: 'draft',
    venue: { name: '', address: '', city: '', country: '' },
    ticketTypes: [{ name: 'General', price: 100000, quantity: 100 }],
  });

  useEffect(() => { fetchMyEvents(); }, []);

  const fetchMyEvents = async () => {
    try {
      const res = await eventsAPI.getMyEvents();
      setEvents(res.data.events);
    } catch { showToast('Failed to load events'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editEvent) { await eventsAPI.update(editEvent._id, form); showToast('Event updated!'); }
      else { await eventsAPI.create(form); showToast('Event created!'); }
      setShowForm(false); setEditEvent(null); resetForm(); fetchMyEvents();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to save'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await eventsAPI.delete(id); setEvents(events.filter(e => e._id !== id)); showToast('Event deleted'); }
    catch { showToast('Delete failed'); }
  };

  const openEdit = (ev) => {
    setEditEvent(ev);
    setForm({ ...ev, startDate: ev.startDate?.slice(0,16) || '', endDate: ev.endDate?.slice(0,16) || '' });
    setShowForm(true);
  };

  const resetForm = () => setForm({
    title: '', description: '', shortDescription: '', category: 'music',
    image: '', startDate: '', endDate: '', status: 'draft',
    venue: { name: '', address: '', city: '', country: '' },
    ticketTypes: [{ name: 'General', price: 100000, quantity: 100 }],
  });

  const setTicketType = (i, k, v) => {
    const tts = [...form.ticketTypes];
    tts[i] = { ...tts[i], [k]: k === 'price' || k === 'quantity' ? Number(v) : v };
    setForm({ ...form, ticketTypes: tts });
  };

  const totalRevenue = events.reduce((s, ev) => s + (ev.ticketTypes?.reduce((a, t) => a + t.sold * t.price, 0) || 0), 0);
  const totalSold    = events.reduce((s, ev) => s + (ev.ticketTypes?.reduce((a, t) => a + t.sold, 0) || 0), 0);

  const inputStyle = { width: '100%', background: '#0a0a0a', border: '1px solid var(--border)', color: 'var(--text)', padding: '12px 16px', fontSize: 13, outline: 'none', fontFamily: 'var(--font-body)', transition: 'border-color 0.2s' };
  const labelStyle = { display: 'block', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 };

  return (
    <div style={{ padding: '60px 48px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px,6vw,80px)', letterSpacing: '2px', lineHeight: 0.95 }}>
            ORGANIZER<br /><span style={{ color: 'var(--accent)' }}>DASHBOARD</span>
          </h1>
          <p style={{ color: 'var(--muted)', marginTop: 10, fontSize: 14 }}>Manage your events and track sales</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditEvent(null); resetForm(); }} style={{
          background: 'var(--accent)', color: '#000', border: 'none',
          padding: '14px 28px', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >+ Create Event</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', marginBottom: 40 }}>
        {[
          { label: 'Total Events', value: events.length, color: 'var(--accent2)' },
          { label: 'Tickets Sold', value: totalSold.toLocaleString(), color: '#00d4aa' },
          { label: 'Published', value: events.filter(e => e.status === 'published').length, color: 'var(--accent)' },
          { label: 'Total Revenue', value: formatPriceFull(totalRevenue), color: 'var(--accent)' },
        ].map((s, i) => (
          <div key={i} style={STAT_STYLE}>
            <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 10 }}>{s.label}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: s.color, letterSpacing: '1px' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Events table */}
      <div style={{ border: '1px solid var(--border)' }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, letterSpacing: '2px' }}>YOUR EVENTS</div>
        </div>
        {loading ? (
          <div style={{ background: 'var(--card)' }}>
            {[1,2,3].map(i => <div key={i} style={{ height: 72, borderBottom: '1px solid var(--border)' }} className="skeleton" />)}
          </div>
        ) : events.length === 0 ? (
          <div style={{ padding: '64px 24px', textAlign: 'center', background: 'var(--card)', color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎪</div>
            <p>No events yet. Create your first event!</p>
          </div>
        ) : events.map(ev => {
          const sold  = ev.ticketTypes?.reduce((s, t) => s + t.sold, 0) || 0;
          const total = ev.ticketTypes?.reduce((s, t) => s + t.quantity, 0) || 0;
          const pct   = total > 0 ? Math.round((sold / total) * 100) : 0;
          return (
            <div key={ev._id} style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: '14px 24px',
              borderBottom: '1px solid var(--border)', background: 'var(--card)', transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
            >
              {ev.image
                ? <img src={ev.image} alt="" style={{ width: 56, height: 42, objectFit: 'cover', flexShrink: 0 }} />
                : <div style={{ width: 56, height: 42, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🎵</div>
              }
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, letterSpacing: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{ev.startDate ? format(new Date(ev.startDate), 'dd MMM yyyy') : '—'} · {ev.venue?.city}</div>
              </div>
              {/* Progress */}
              <div style={{ width: 120, flexShrink: 0 }}>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 5, letterSpacing: '0.5px' }}>{sold}/{total} sold</div>
                <div style={{ height: 3, background: 'var(--border)' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: pct >= 80 ? 'var(--accent2)' : 'var(--accent)', transition: 'width 0.3s' }} />
                </div>
              </div>
              {/* Status */}
              <span style={{
                fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', flexShrink: 0,
                border: `1px solid ${ev.status === 'published' ? '#00d4aa' : 'var(--border)'}`,
                color: ev.status === 'published' ? '#00d4aa' : 'var(--muted)',
                padding: '4px 10px',
              }}>{ev.status}</span>
              {/* Actions */}
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <Link to={`/events/${ev._id}`} style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', color: 'var(--muted)', fontSize: 14, transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--text)'; e.currentTarget.style.color = 'var(--text)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)'; }}
                >↗</Link>
                <button onClick={() => openEdit(ev)} style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(232,255,71,0.3)', color: 'var(--accent)', background: 'rgba(232,255,71,0.05)', fontSize: 14, cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(232,255,71,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(232,255,71,0.05)'}
                >✎</button>
                <button onClick={() => handleDelete(ev._id)} style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,60,110,0.3)', color: 'var(--accent2)', background: 'rgba(255,60,110,0.05)', fontSize: 14, cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,60,110,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,60,110,0.05)'}
                >✕</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create/Edit Modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 2000, overflowY: 'auto',
          background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 20px',
        }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: 36, width: '100%', maxWidth: 640, animation: 'fadeUp 0.2s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: '2px' }}>{editEvent ? 'EDIT EVENT' : 'CREATE EVENT'}</div>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 28, lineHeight: 1 }}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              {[{ key: 'title', label: 'Event Title', ph: 'e.g. Summer Music Festival 2025' }, { key: 'image', label: 'Image URL', ph: 'https://...' }].map(f => (
                <div key={f.key} style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.ph} style={inputStyle} required={f.key === 'title'}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                </div>
              ))}
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} required style={{ ...inputStyle, resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {['music','sports','arts','food','tech','business','comedy','film','other'].map(c => <option key={c} value={c} style={{ background: '#111' }}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {['draft','published','cancelled'].map(s => <option key={s} value={s} style={{ background: '#111' }}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle}>Start Date & Time</label>
                  <input type="datetime-local" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>End Date & Time</label>
                  <input type="datetime-local" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} style={inputStyle} required />
                </div>
              </div>
              {/* Venue */}
              <div style={{ border: '1px solid var(--border)', padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 12, fontWeight: 700 }}>Venue</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[{ k: 'name', ph: 'Venue name' }, { k: 'city', ph: 'City' }, { k: 'address', ph: 'Address' }, { k: 'country', ph: 'Country' }].map(({ k, ph }) => (
                    <input key={k} value={form.venue[k]} placeholder={ph} required
                      onChange={e => setForm({ ...form, venue: { ...form.venue, [k]: e.target.value } })}
                      style={inputStyle}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'}
                    />
                  ))}
                </div>
              </div>
              {/* Ticket types */}
              <div style={{ border: '1px solid var(--border)', padding: 16, marginBottom: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>Ticket Types</div>
                  <button type="button" onClick={() => setForm({ ...form, ticketTypes: [...form.ticketTypes, { name: 'New Type', price: 0, quantity: 100 }] })}
                    style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, letterSpacing: '1px' }}>+ ADD TYPE</button>
                </div>
                {form.ticketTypes.map((tt, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, marginBottom: 8 }}>
                    <input value={tt.name} placeholder="Name" onChange={e => setTicketType(i, 'name', e.target.value)} style={inputStyle} />
                    <input type="number" value={tt.price} placeholder="Price (IDR)" min="0" onChange={e => setTicketType(i, 'price', e.target.value)} style={inputStyle} />
                    <input type="number" value={tt.quantity} placeholder="Qty" min="1" onChange={e => setTicketType(i, 'quantity', e.target.value)} style={inputStyle} />
                    {form.ticketTypes.length > 1 && (
                      <button type="button" onClick={() => setForm({ ...form, ticketTypes: form.ticketTypes.filter((_,j) => j !== i) })}
                        style={{ width: 40, height: 42, border: '1px solid rgba(255,60,110,0.3)', background: 'transparent', color: 'var(--accent2)', cursor: 'pointer', fontSize: 16 }}>×</button>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: 14, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, fontWeight: 600, letterSpacing: '1px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{ flex: 2, padding: 14, background: 'var(--accent)', color: '#000', border: 'none', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? 'Saving...' : editEvent ? 'Update Event' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
