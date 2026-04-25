import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ordersAPI } from '../utils/api';
import { formatPriceFull } from '../utils/formatPrice';
import { useToast } from '../hooks/useToast';

const STATUS_STYLE = {
  confirmed: { color: '#00d4aa', border: '#00d4aa' },
  pending:   { color: '#E8FF47', border: '#E8FF47' },
  cancelled: { color: 'var(--accent2)', border: 'var(--accent2)' },
  refunded:  { color: 'var(--muted)', border: 'var(--border)' },
};

export default function MyTicketsPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    ordersAPI.getMyOrders()
      .then(r => setOrders(r.data.orders))
      .catch(() => showToast('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (orderId) => {
    setCancelling(true);
    try {
      await ordersAPI.cancel(orderId);
      setOrders(orders.map(o => o._id === orderId ? { ...o, status: 'cancelled' } : o));
      setSelected(null);
      showToast('Order cancelled');
    } catch (err) {
      showToast(err.response?.data?.message || 'Cancel failed');
    } finally {
      setCancelling(false);
    }
  };

  const GENRE_COLORS = {
    music:'linear-gradient(135deg,#1a0a2e,#3d0f6e)', sports:'linear-gradient(135deg,#0d1f0d,#0a3d1f)',
    tech:'linear-gradient(135deg,#080d1a,#0f1f3d)', food:'linear-gradient(135deg,#1a1200,#3d2c00)',
    arts:'linear-gradient(135deg,#150a20,#2d1a3d)', other:'linear-gradient(135deg,#111,#1c1c1c)',
  };

  return (
    <div style={{ padding: '60px 48px 80px' }}>
      <div style={{ marginBottom: 48 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px,8vw,96px)', letterSpacing: '2px', lineHeight: 0.95 }}>
          MY<br /><span style={{ color: 'var(--accent)' }}>TICKETS</span>
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 12, fontSize: 14, letterSpacing: '1px' }}>
          {orders.length} order{orders.length !== 1 ? 's' : ''}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: 'var(--border)', border: '1px solid var(--border)' }}>
          {[1,2,3].map(i => <div key={i} style={{ height: 140 }} className="skeleton" />)}
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>🎟️</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, marginBottom: 12 }}>No tickets yet</div>
          <p style={{ marginBottom: 28 }}>Discover amazing events and get your first ticket!</p>
          <button onClick={() => navigate('/events')} style={{
            background: 'var(--accent)', color: '#000', border: 'none',
            padding: '14px 32px', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase',
          }}>Browse Events</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1, background: 'var(--border)', border: '1px solid var(--border)' }}>
          {orders.map(order => {
            const sc = STATUS_STYLE[order.status] || STATUS_STYLE.pending;
            const gradient = GENRE_COLORS[order.event?.category] || GENRE_COLORS.other;
            return (
              <div key={order._id}
                onClick={() => setSelected(order)}
                style={{ display: 'flex', background: 'var(--card)', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
              >
                {/* Gradient color strip */}
                <div style={{ width: 160, flexShrink: 0, position: 'relative', overflow: 'hidden', minHeight: 120 }}>
                  {order.event?.image
                    ? <img src={order.event.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>🎵</div>
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 8 }}>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, letterSpacing: '1px', lineHeight: 1 }}>{order.event?.title}</h3>
                      <span style={{
                        fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', flexShrink: 0,
                        border: `1px solid ${sc.border}`, color: sc.color, padding: '4px 10px',
                      }}>{order.status}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                      {[
                        { icon: '📅', val: order.event?.startDate ? format(new Date(order.event.startDate), 'dd MMM yyyy') : '—' },
                        { icon: '📍', val: order.event?.venue?.city },
                        { icon: '🎟️', val: `${order.quantity}× ${order.ticketTypeName}` },
                      ].map(m => (
                        <div key={m.icon} style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
                          {m.icon} <span>{m.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--muted2)', letterSpacing: '1px', textTransform: 'uppercase' }}>#{order.orderNumber}</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--accent)' }}>
                      {formatPriceFull(order.total)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }} onClick={() => setSelected(null)}>
          <div style={{
            background: 'var(--card)', border: '1px solid var(--border2, #2e2e2e)',
            padding: 36, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto',
            animation: 'fadeUp 0.2s ease',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: '2px', lineHeight: 1 }}>ORDER DETAILS</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6, letterSpacing: '1px' }}>#{selected.orderNumber}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 24, lineHeight: 1, padding: 4 }}>×</button>
            </div>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 20, letterSpacing: '1px' }}>{selected.event?.title}</h3>

            {/* Ticket list */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 12, fontWeight: 700 }}>Your Tickets</div>
              {selected.tickets?.map(ticket => (
                <div key={ticket.ticketCode} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '14px 16px', marginBottom: 8,
                  border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{ticket.holderName}</div>
                    <div style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--accent)', letterSpacing: '2px' }}>{ticket.ticketCode}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{ticket.ticketType}</div>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
                    border: `1px solid ${ticket.status === 'valid' ? '#00d4aa' : 'var(--accent2)'}`,
                    color: ticket.status === 'valid' ? '#00d4aa' : 'var(--accent2)',
                    padding: '4px 10px',
                  }}>{ticket.status}</span>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: 16, marginBottom: 24 }}>
              {[
                ['Ticket Type', selected.ticketTypeName],
                ['Quantity', selected.quantity],
                ['Subtotal', formatPriceFull(selected.subtotal)],
                ['Service Fee (5%)', formatPriceFull(selected.serviceFee)],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: 'var(--muted)' }}>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
              <div style={{ height: 1, background: 'var(--border)', margin: '12px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, letterSpacing: '2px', textTransform: 'uppercase' }}>Total</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--accent)' }}>{formatPriceFull(selected.total)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {selected.status === 'confirmed' && (
                <button onClick={() => handleCancel(selected._id)} disabled={cancelling} style={{
                  flex: 1, padding: 14, border: '1px solid var(--accent2)', background: 'transparent',
                  color: 'var(--accent2)', fontWeight: 700, fontSize: 12, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer',
                }}>{cancelling ? 'Cancelling...' : 'Cancel Order'}</button>
              )}
              <Link to={`/events/${selected.event?._id}`} style={{
                flex: 2, padding: 14, background: 'var(--accent)', color: '#000',
                fontWeight: 700, fontSize: 12, letterSpacing: '1px', textTransform: 'uppercase',
                textAlign: 'center', display: 'block',
              }}>View Event →</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
