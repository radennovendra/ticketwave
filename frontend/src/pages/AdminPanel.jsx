import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { adminAPI, eventsAPI } from '../utils/api';
import { formatPriceFull } from '../utils/formatPrice';
import { useToast } from '../hooks/useToast';

export default function AdminPanel() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [sRes, uRes, oRes, eRes] = await Promise.all([
          adminAPI.getStats(), adminAPI.getUsers(),
          adminAPI.getAllOrders(), eventsAPI.getAll({ limit: 50 }),
        ]);
        setStats(sRes.data.stats); setUsers(uRes.data.users);
        setOrders(oRes.data.orders); setEvents(eRes.data.events);
      } catch { showToast('Failed to load admin data'); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleRoleChange = async (userId, role) => {
    try { await adminAPI.updateUserRole(userId, role); setUsers(users.map(u => u._id === userId ? { ...u, role } : u)); showToast('Role updated'); }
    catch { showToast('Update failed'); }
  };

  const handleFeature = async (eventId, isFeatured) => {
    try { await adminAPI.featureEvent(eventId, isFeatured); setEvents(events.map(e => e._id === eventId ? { ...e, isFeatured } : e)); showToast(isFeatured ? '⭐ Featured!' : 'Unfeatured'); }
    catch { showToast('Update failed'); }
  };

  const TABS = ['overview', 'users', 'events', 'orders'];
  const ROLE_COLOR = { admin: 'var(--accent2)', organizer: 'var(--accent)', user: '#00d4aa' };

  return (
    <div style={{ padding: '60px 48px 80px' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px,6vw,80px)', letterSpacing: '2px', lineHeight: 0.95 }}>
          ADMIN<br /><span style={{ color: 'var(--accent2)' }}>PANEL</span>
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 10, fontSize: 14 }}>Platform management and analytics</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 36, borderBottom: '1px solid var(--border)' }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '12px 24px', background: 'none', border: 'none',
            borderBottom: `2px solid ${tab === t ? 'var(--accent)' : 'transparent'}`,
            color: tab === t ? 'var(--accent)' : 'var(--muted)',
            fontSize: 12, letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700,
            cursor: 'pointer', transition: 'all 0.2s', marginBottom: -1,
          }}>{t}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)' }}>
          {[1,2,3,4].map(i => <div key={i} style={{ height: 100 }} className="skeleton" />)}
        </div>
      ) : (
        <>
          {/* Overview */}
          {tab === 'overview' && stats && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', marginBottom: 32 }}>
                {[
                  { label: 'Total Users',   value: stats.totalUsers,  color: 'var(--accent2)' },
                  { label: 'Total Events',  value: stats.totalEvents, color: 'var(--accent)' },
                  { label: 'Total Orders',  value: stats.totalOrders, color: '#00d4aa' },
                  { label: 'Total Revenue', value: formatPriceFull(stats.totalRevenue || 0), color: 'var(--accent)' },
                ].map((s, i) => (
                  <div key={i} style={{ background: 'var(--card)', padding: '20px 24px' }}>
                    <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>{s.label}</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              {/* Recent orders */}
              <div style={{ border: '1px solid var(--border)' }}>
                <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '2px' }}>RECENT ORDERS</div>
                </div>
                {orders.slice(0,10).map(order => (
                  <div key={order._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 24px', borderBottom: '1px solid var(--border)', background: 'var(--card)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
                  >
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, letterSpacing: '1px' }}>{order.event?.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{order.user?.name} · {order.quantity} ticket(s)</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--accent)' }}>{formatPriceFull(order.total)}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{order.createdAt ? format(new Date(order.createdAt), 'dd MMM yyyy') : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Users */}
          {tab === 'users' && (
            <div style={{ border: '1px solid var(--border)' }}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '2px' }}>USER MANAGEMENT ({users.length})</div>
              </div>
              {users.map(user => (
                <div key={user._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', borderBottom: '1px solid var(--border)', background: 'var(--card)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
                >
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#000', flexShrink: 0 }}>
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{user.email}</div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted2)', flexShrink: 0 }}>{user.createdAt ? format(new Date(user.createdAt), 'dd MMM yyyy') : ''}</div>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', border: `1px solid ${ROLE_COLOR[user.role]}`, color: ROLE_COLOR[user.role], padding: '4px 10px', flexShrink: 0 }}>{user.role}</span>
                  <select value={user.role} onChange={e => handleRoleChange(user._id, e.target.value)}
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '6px 10px', fontSize: 12, cursor: 'pointer', flexShrink: 0, outline: 'none' }}>
                    {['user','organizer','admin'].map(r => <option key={r} value={r} style={{ background: '#111' }}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* Events */}
          {tab === 'events' && (
            <div style={{ border: '1px solid var(--border)' }}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '2px' }}>EVENT MANAGEMENT ({events.length})</div>
              </div>
              {events.map(ev => (
                <div key={ev._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', borderBottom: '1px solid var(--border)', background: 'var(--card)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
                >
                  {ev.image
                    ? <img src={ev.image} alt="" style={{ width: 52, height: 38, objectFit: 'cover', flexShrink: 0 }} />
                    : <div style={{ width: 52, height: 38, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>🎵</div>
                  }
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, letterSpacing: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{ev.organizer?.name} · {ev.venue?.city}</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', border: `1px solid ${ev.status === 'published' ? '#00d4aa' : 'var(--border)'}`, color: ev.status === 'published' ? '#00d4aa' : 'var(--muted)', padding: '4px 10px', flexShrink: 0 }}>{ev.status}</span>
                  <button onClick={() => handleFeature(ev._id, !ev.isFeatured)} style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px',
                    border: `1px solid ${ev.isFeatured ? 'rgba(232,255,71,0.4)' : 'var(--border)'}`,
                    background: ev.isFeatured ? 'rgba(232,255,71,0.08)' : 'transparent',
                    color: ev.isFeatured ? 'var(--accent)' : 'var(--muted)',
                    fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', cursor: 'pointer', flexShrink: 0,
                  }}>{ev.isFeatured ? '★ Featured' : '☆ Feature'}</button>
                </div>
              ))}
            </div>
          )}

          {/* Orders */}
          {tab === 'orders' && (
            <div style={{ border: '1px solid var(--border)' }}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '2px' }}>ALL ORDERS ({orders.length})</div>
              </div>
              {orders.map(order => (
                <div key={order._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', borderBottom: '1px solid var(--border)', background: 'var(--card)', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1c1c1c'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, letterSpacing: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.event?.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{order.user?.name} · {order.quantity} ticket(s) · #{order.orderNumber}</div>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', flexShrink: 0, padding: '4px 10px',
                    border: `1px solid ${order.status === 'confirmed' ? '#00d4aa' : 'rgba(255,60,110,0.4)'}`,
                    color: order.status === 'confirmed' ? '#00d4aa' : 'var(--accent2)',
                  }}>{order.status}</span>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--accent)', flexShrink: 0 }}>{formatPriceFull(order.total)}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted2)', flexShrink: 0 }}>{order.createdAt ? format(new Date(order.createdAt), 'dd MMM') : ''}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
