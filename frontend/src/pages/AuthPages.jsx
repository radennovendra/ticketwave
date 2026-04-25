import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, register, clearError } from '../store/authSlice';

const inputStyle = {
  width: '100%', background: '#0e0e0e', border: '1px solid var(--border)',
  color: 'var(--text)', padding: '14px 18px', fontSize: 14, outline: 'none',
  fontFamily: 'var(--font-body)', transition: 'border-color 0.2s',
};
const labelStyle = {
  display: 'block', fontSize: 11, letterSpacing: '2px',
  textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8,
};

function AuthLayout({ children, title, subtitle }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '80px 20px',
      background: 'radial-gradient(ellipse 60% 60% at 50% 0%, rgba(232,255,71,0.05) 0%, transparent 70%)',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: 32, letterSpacing: 4, display: 'inline-block', marginBottom: 28 }}>
            TICKET<span style={{ color: 'var(--accent2)' }}>WAVE</span>
          </Link>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 52, letterSpacing: '3px', marginBottom: 10 }}>{title}</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{subtitle}</p>
        </div>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: 36 }}>{children}</div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector(s => s.auth);

  useEffect(() => { if (user) navigate('/'); }, [user, navigate]);
  useEffect(() => { dispatch(clearError()); }, []);
  useEffect(() => { if (error) alert(error); }, [error]);

  return (
    <AuthLayout title="WELCOME BACK" subtitle="Sign in to your account">
      <form onSubmit={e => { e.preventDefault(); dispatch(login({ email, password })); }}>
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} required />
        </div>
        <div style={{ marginBottom: 24, position: 'relative' }}>
          <label style={labelStyle}>Password</label>
          <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" style={{ ...inputStyle, paddingRight: 48 }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} required />
          <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: 38, background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 16 }}>{showPass ? '🙈' : '👁'}</button>
        </div>
        <button type="submit" disabled={loading} style={{ width: '100%', background: 'var(--accent)', color: '#000', border: 'none', padding: '16px', fontWeight: 700, fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase', transition: 'all 0.2s', opacity: loading ? 0.7 : 1 }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#fff'; }}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
        >{loading ? 'Signing in...' : 'Sign In'}</button>
      </form>
      <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--muted)' }}>
        No account? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign Up</Link>
      </div>
      <div style={{ marginTop: 20, padding: '14px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--muted)', lineHeight: 1.7 }}>
        <strong style={{ color: 'var(--accent)', letterSpacing: '1px' }}>DEMO</strong><br />
        admin@ticketwave.com / admin123<br />
        organizer@ticketwave.com / organizer123<br />
        user@ticketwave.com / user123
      </div>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector(s => s.auth);

  useEffect(() => { if (user) navigate('/'); }, [user, navigate]);
  useEffect(() => { dispatch(clearError()); }, []);
  useEffect(() => { if (error) alert(error); }, [error]);

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  return (
    <AuthLayout title="JOIN US" subtitle="Create your TicketWave account">
      <form onSubmit={e => { e.preventDefault(); dispatch(register(form)); }}>
        {[{ key: 'name', label: 'Full Name', type: 'text', ph: 'John Doe' }, { key: 'email', label: 'Email', type: 'email', ph: 'you@example.com' }, { key: 'password', label: 'Password', type: 'password', ph: 'Min. 6 characters' }].map(f => (
          <div key={f.key} style={{ marginBottom: 20 }}>
            <label style={labelStyle}>{f.label}</label>
            <input type={f.type} value={form[f.key]} onChange={set(f.key)} placeholder={f.ph} style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'} required />
          </div>
        ))}
        <div style={{ marginBottom: 28 }}>
          <label style={labelStyle}>Account Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[{ value: 'user', label: 'EVENT GOER', desc: 'Browse & buy tickets' }, { value: 'organizer', label: 'ORGANIZER', desc: 'Create & manage events' }].map(opt => (
              <div key={opt.value} onClick={() => setForm({ ...form, role: opt.value })} style={{
                padding: '14px 16px', cursor: 'pointer', transition: 'all 0.2s',
                border: `1px solid ${form.role === opt.value ? 'var(--accent)' : 'var(--border)'}`,
                background: form.role === opt.value ? 'rgba(232,255,71,0.05)' : 'transparent',
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '1.5px', color: form.role === opt.value ? 'var(--accent)' : 'var(--text)', marginBottom: 3 }}>{opt.label}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{opt.desc}</div>
              </div>
            ))}
          </div>
        </div>
        <button type="submit" disabled={loading} style={{ width: '100%', background: 'var(--accent)', color: '#000', border: 'none', padding: 16, fontWeight: 700, fontSize: 13, letterSpacing: '1.5px', textTransform: 'uppercase', transition: 'all 0.2s', opacity: loading ? 0.7 : 1 }}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--muted)' }}>
        Already a member? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign In</Link>
      </div>
    </AuthLayout>
  );
}
