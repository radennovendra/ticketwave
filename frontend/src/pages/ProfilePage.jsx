import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getMe } from '../store/authSlice';
import { authAPI } from '../utils/api';
import { useToast } from '../hooks/useToast';

const ROLE_COLOR = { admin: 'var(--accent2)', organizer: 'var(--accent)', user: '#00d4aa' };

export default function ProfilePage() {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', avatar: user?.avatar || '' });
  const [saving, setSaving] = useState(false);

  const inputStyle = { width: '100%', background: '#0a0a0a', border: '1px solid var(--border)', color: 'var(--text)', padding: '14px 18px', fontSize: 14, outline: 'none', fontFamily: 'var(--font-body)', transition: 'border-color 0.2s' };
  const labelStyle = { display: 'block', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await authAPI.updateProfile(form);
      await dispatch(getMe());
      showToast('Profile updated!');
    } catch { showToast('Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ padding: '60px 48px 80px', maxWidth: 680, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px,6vw,80px)', letterSpacing: '2px', lineHeight: 0.95, marginBottom: 40 }}>
        MY<br /><span style={{ color: 'var(--accent)' }}>PROFILE</span>
      </h1>

      <div style={{ border: '1px solid var(--border)' }}>
        {/* Header */}
        <div style={{ padding: '32px 36px', borderBottom: '1px solid var(--border)', background: 'linear-gradient(135deg,rgba(232,255,71,0.04),rgba(255,60,110,0.04))', display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg,var(--accent),var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 32, color: '#000',
            boxShadow: '0 0 30px rgba(232,255,71,0.2)',
          }}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: '2px', marginBottom: 8 }}>{user?.name}</div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{user?.email}</span>
              <span style={{
                fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase',
                border: `1px solid ${ROLE_COLOR[user?.role]}`, color: ROLE_COLOR[user?.role], padding: '3px 10px',
              }}>{user?.role}</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} style={{ padding: '32px 36px', background: 'var(--card)' }}>
          <div style={{ fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 24, fontWeight: 700 }}>Edit Information</div>
          {[
            { key: 'name', label: 'Full Name', type: 'text', ph: 'Your full name' },
            { key: 'phone', label: 'Phone Number', type: 'tel', ph: '+62 xxx xxxx xxxx' },
            { key: 'avatar', label: 'Avatar URL', type: 'url', ph: 'https://...' },
          ].map(f => (
            <div key={f.key} style={{ marginBottom: 20 }}>
              <label style={labelStyle}>{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.ph} style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}
          <div style={{ marginBottom: 28 }}>
            <label style={labelStyle}>Email Address</label>
            <input type="email" value={user?.email} disabled style={{ ...inputStyle, opacity: 0.4, cursor: 'not-allowed' }} />
            <p style={{ fontSize: 11, color: 'var(--muted2)', marginTop: 6, letterSpacing: '0.5px' }}>Email cannot be changed</p>
          </div>
          <button type="submit" disabled={saving} style={{
            background: 'var(--accent)', color: '#000', border: 'none',
            padding: '14px 32px', fontWeight: 700, fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase',
            transition: 'all 0.2s', opacity: saving ? 0.7 : 1, cursor: 'pointer',
          }}
            onMouseEnter={e => { if (!saving) e.currentTarget.style.background = '#fff'; }}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
          >{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}
