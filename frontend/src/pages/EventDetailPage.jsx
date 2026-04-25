import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { eventsAPI, ordersAPI } from '../utils/api';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { formatPrice, formatPriceFull } from '../utils/formatPrice';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    eventsAPI.getOne(id)
      .then(r => { setEvent(r.data.event); })
      .catch(() => navigate('/events'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ padding: '60px 48px' }}>
      {[1,2].map(i => <div key={i} style={{ height: i === 1 ? 320 : 200, marginBottom: 16 }} className="skeleton" />)}
    </div>
  );
  if (!event) return null;

  const ticket = event.ticketTypes?.[selectedIdx];
  const available = ticket ? ticket.quantity - (ticket.sold || 0) : 0;
  const soldOut = !event.ticketTypes?.length || event.ticketTypes.every(t => t.sold >= t.quantity);
  const subtotal = ticket ? ticket.price * qty : 0;
  const fee = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + fee;

  const GENRE_COLORS = {
    music:'linear-gradient(135deg,#1a0a2e,#3d0f6e)', sports:'linear-gradient(135deg,#0d1f0d,#0a3d1f)',
    tech:'linear-gradient(135deg,#080d1a,#0f1f3d)', food:'linear-gradient(135deg,#1a1200,#3d2c00)',
    arts:'linear-gradient(135deg,#150a20,#2d1a3d)', comedy:'linear-gradient(135deg,#1a0d0a,#3d1a0f)',
    other:'linear-gradient(135deg,#111,#1c1c1c)',
  };
  const gradient = GENRE_COLORS[event.category] || GENRE_COLORS.other;

  const handleAddToCart = () => {
    if (!ticket) return;
    addToCart({
      eventId: event._id,
      eventTitle: event.title,
      eventDate: event.startDate ? format(new Date(event.startDate), 'dd MMM yyyy') : '',
      eventVenue: event.venue?.name,
      ticketName: ticket.name,
      ticketTypeId: ticket._id,
      price: ticket.price,
      qty,
    });
    showToast(`🎟️ ${qty}x ${ticket.name} added to cart!`);
  };

  const handleBuyNow = async () => {
    if (!user) { navigate('/login'); return; }
    handleAddToCart();
    navigate('/checkout');
  };

  return (
    <div>
      {/* Banner */}
      <div style={{ height: 320, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: gradient }}>
        {event.banner || event.image
          ? <img src={event.banner || event.image} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
          : <div style={{ fontSize: 120, position: 'relative', zIndex: 1 }}>🎵</div>
        }
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, var(--bg) 100%)' }} />
      </div>

      <div style={{ display: 'flex', gap: 60, padding: '0 48px 80px', marginTop: -60, position: 'relative', zIndex: 2 }}>
        {/* ── LEFT: Info ── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 13, letterSpacing: '1px', cursor: 'pointer', marginBottom: 24, padding: 0, transition: 'color 0.2s' }}
            onMouseEnter={e => e.target.style.color = 'var(--text)'}
            onMouseLeave={e => e.target.style.color = 'var(--muted)'}
          >← Back</button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent2)', border: '1px solid var(--accent2)', padding: '3px 10px' }}>{event.category}</span>
            {event.isFeatured && <span style={{ background: 'var(--accent)', color: '#000', fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', padding: '4px 10px' }}>FEATURED</span>}
            {soldOut && <span style={{ background: 'var(--accent2)', color: '#fff', fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', padding: '4px 10px' }}>SOLD OUT</span>}
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px,6vw,80px)', letterSpacing: '2px', lineHeight: 1, marginBottom: 20 }}>{event.title}</h1>

          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', marginBottom: 20 }}>
            <div style={{ fontSize: 14, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
              📅 <span style={{ color: 'var(--text)' }}>{event.startDate ? format(new Date(event.startDate), 'EEEE, d MMMM yyyy · HH:mm') : '—'}</span>
            </div>
            <div style={{ fontSize: 14, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
              📍 <span style={{ color: 'var(--text)' }}>{event.venue?.name}, {event.venue?.city}</span>
            </div>
          </div>

          {event.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 36 }}>
              {event.tags.map(t => (
                <span key={t} style={{ background: 'var(--surface)', border: '1px solid var(--border)', fontSize: 11, letterSpacing: '1.5px', textTransform: 'uppercase', padding: '4px 12px', color: 'var(--muted)' }}>{t}</span>
              ))}
            </div>
          )}

          {/* About */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 16, fontWeight: 700 }}>About This Event</div>
            <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.8, fontWeight: 300, maxWidth: 600 }}>{event.description}</p>
          </div>

          {/* Organizer */}
          {event.organizer && (
            <div style={{ marginBottom: 40 }}>
              <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 16, fontWeight: 700 }}>Organizer</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: '#000' }}>
                  {event.organizer.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{event.organizer.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Event Organizer</div>
                </div>
              </div>
            </div>
          )}

          {/* Lineup-style ticket types list */}
          <div>
            <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 16, fontWeight: 700 }}>Ticket Types</div>
            {event.ticketTypes?.map((t, i) => {
              const avail = t.quantity - (t.sold || 0);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--border)', width: 36, flexShrink: 0 }}>{String(i+1).padStart(2,'0')}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '1px' }}>{t.name}</div>
                    {t.description && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{t.description}</div>}
                    <div style={{ fontSize: 11, color: avail > 0 ? 'var(--teal)' : 'var(--accent2)', marginTop: 3, letterSpacing: '1px', textTransform: 'uppercase' }}>{avail > 0 ? `${avail} remaining` : 'Sold Out'}</div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--accent)', flexShrink: 0 }}>{formatPrice(t.price)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── RIGHT: Ticket Panel ── */}
        <div style={{ width: 360, flexShrink: 0 }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: 28, position: 'sticky', top: 90 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, letterSpacing: '2px', marginBottom: 20 }}>Get Tickets</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {event.ticketTypes?.map((t, i) => {
                const avail = t.quantity - (t.sold || 0);
                return (
                  <div key={i}
                    onClick={() => avail > 0 && setSelectedIdx(i)}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      border: `1px solid ${i === selectedIdx ? 'var(--accent)' : 'var(--border)'}`,
                      padding: '14px 16px', cursor: avail > 0 ? 'pointer' : 'not-allowed',
                      transition: 'border-color 0.2s, background 0.2s', opacity: avail <= 0 ? 0.5 : 1,
                      background: i === selectedIdx ? 'rgba(232,255,71,0.05)' : 'transparent',
                    }}
                    onMouseEnter={e => { if (avail > 0) e.currentTarget.style.borderColor = 'var(--accent)'; }}
                    onMouseLeave={e => { if (i !== selectedIdx) e.currentTarget.style.borderColor = 'var(--border)'; }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{avail > 0 ? `${avail} left` : 'Sold out'}</div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--accent)', flexShrink: 0 }}>{formatPrice(t.price)}</div>
                  </div>
                );
              })}
            </div>

            {!soldOut && ticket && (
              <>
                {/* Qty */}
                <div style={{ marginBottom: 24 }}>
                  <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 10 }}>Quantity</div>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border)', width: 'fit-content' }}>
                    <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: 20, width: 44, height: 44, transition: 'background 0.2s' }}
                      onMouseEnter={e => e.target.style.background = 'var(--surface)'}
                      onMouseLeave={e => e.target.style.background = 'none'}
                    >−</button>
                    <span style={{ width: 60, textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 24, borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)', padding: '8px 0' }}>{qty}</span>
                    <button onClick={() => setQty(q => Math.min(Math.min(available, 10), q + 1))} style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: 20, width: 44, height: 44, transition: 'background 0.2s' }}
                      onMouseEnter={e => e.target.style.background = 'var(--surface)'}
                      onMouseLeave={e => e.target.style.background = 'none'}
                    >+</button>
                  </div>
                </div>

                {/* Total */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0 6px', borderTop: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)' }}>Total</div>
                    <div style={{ fontSize: 10, color: 'var(--muted2)', marginTop: 2 }}>incl. booking fee</div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, color: 'var(--accent)' }}>{formatPrice(grandTotal)}</div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'right', marginBottom: 20 }}>{formatPriceFull(grandTotal)}</div>

                <button onClick={handleAddToCart} style={{
                  width: '100%', border: '1px solid var(--accent)', background: 'transparent', color: 'var(--accent)',
                  padding: 16, fontWeight: 700, fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase', transition: 'all 0.2s', marginBottom: 10,
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(232,255,71,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >Add to Cart</button>
                <button onClick={handleBuyNow} disabled={purchasing} style={{
                  width: '100%', border: 'none', background: 'var(--accent)', color: '#000',
                  padding: 16, fontWeight: 800, fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase', transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >{purchasing ? 'Processing...' : 'Buy Now →'}</button>
              </>
            )}

            {soldOut && (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7, marginBottom: 16 }}>This event is sold out. Join the waitlist to be notified if tickets become available.</p>
                <button style={{ width: '100%', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', padding: 14, fontSize: 12, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', transition: 'all 0.2s' }}>Join Waitlist</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
