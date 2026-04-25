import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { ordersAPI } from '../utils/api';
import { formatPrice, formatPriceFull } from '../utils/formatPrice';

export default function CheckoutPage() {
  const { cart, removeFromCart, clearCart, total } = useCart();
  const { showToast } = useToast();
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [paid, setPaid] = useState(false);
  const [loading, setLoading] = useState(false);

  const bookingFee = Math.round(total * 0.05);
  const grandTotal = total + bookingFee;

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handlePay = async () => {
    setLoading(true);
    try {
      if (user && cart.length > 0) {
        for (const item of cart) {
          await ordersAPI.create({
            eventId: item.eventId,
            ticketTypeId: item.ticketTypeId,
            quantity: item.qty,
            attendees: [{ name: form.name, email: form.email }],
          });
        }
      }
      clearCart();
      setPaid(true);
      showToast('🎉 Payment successful! Check your email.');
    } catch (err) {
      showToast('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (paid) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center', padding: '40px 20px', animation: 'fadeUp 0.6s ease both' }}>
      <div style={{ fontSize: 80, marginBottom: 24 }}>🎟️</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(60px,10vw,100px)', color: 'var(--accent)', letterSpacing: '4px', marginBottom: 16 }}>YOU'RE IN!</h1>
      <p style={{ fontSize: 16, color: 'var(--muted)', marginBottom: 40 }}>Your tickets have been sent to <strong style={{ color: 'var(--text)' }}>{form.email}</strong></p>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={() => navigate('/my-tickets')} style={{ background: 'var(--accent)', color: '#000', border: 'none', padding: '14px 32px', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase' }}>View My Tickets</button>
        <button onClick={() => navigate('/')} style={{ background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '14px 24px', fontSize: 13, transition: 'border-color 0.2s' }}>Back to Home</button>
      </div>
    </div>
  );

  const inputStyle = { width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', padding: '14px 18px', fontSize: 14, outline: 'none', transition: 'border-color 0.2s', fontFamily: 'var(--font-body)' };
  const labelStyle = { display: 'block', fontSize: 11, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 };

  return (
    <div style={{ padding: '60px 48px 80px', maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 64, letterSpacing: '3px', marginBottom: 40 }}>CHECKOUT</h1>

      {/* Steps */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 48 }}>
        {['Cart', 'Details', 'Payment'].map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: step === i+1 ? 1 : step > i ? 0.7 : 0.3, transition: 'opacity 0.3s' }}>
              <div style={{
                width: 32, height: 32, border: `1px solid ${step === i+1 ? 'var(--accent)' : step > i+1 ? 'var(--accent)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontSize: 18,
                background: step > i+1 ? 'var(--accent)' : 'transparent',
                color: step > i+1 ? '#000' : step === i+1 ? 'var(--accent)' : 'var(--text)',
                transition: 'all 0.3s',
              }}>{step > i+1 ? '✓' : i+1}</div>
              <div style={{ fontSize: 12, letterSpacing: '2px', textTransform: 'uppercase' }}>{s}</div>
            </div>
            {i < 2 && <div style={{ flex: 1, height: 1, background: step > i+1 ? 'var(--accent)' : 'var(--border)', margin: '0 16px', transition: 'background 0.3s' }} />}
          </React.Fragment>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          {/* Step 1: Cart */}
          {step === 1 && (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: '2px', marginBottom: 24 }}>Your Cart</div>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, color: 'var(--muted)', fontFamily: 'var(--font-display)', fontSize: 28 }}>
                  <div style={{ fontSize: 52 }}>🎵</div>
                  <div>Your cart is empty</div>
                  <button onClick={() => navigate('/events')} style={{ background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '14px 24px', fontSize: 13, fontFamily: 'var(--font-body)' }}>Browse Events</button>
                </div>
              ) : (
                <>
                  {cart.map(item => (
                    <div key={`${item.eventId}-${item.ticketName}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '20px 0', borderBottom: '1px solid var(--border)', gap: 20 }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '1px', marginBottom: 4 }}>{item.eventTitle}</div>
                        <div style={{ fontSize: 13, color: 'var(--accent)', marginBottom: 2 }}>{item.ticketName} · {item.eventDate}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{item.eventVenue}</div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '1px', marginBottom: 4 }}>×{item.qty}</div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--accent)', marginBottom: 8 }}>{formatPrice(item.price * item.qty)}</div>
                        <button onClick={() => removeFromCart(item.eventId, item.ticketName)} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 11, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer', textDecoration: 'underline', transition: 'color 0.2s' }}
                          onMouseEnter={e => e.target.style.color = 'var(--accent2)'}
                          onMouseLeave={e => e.target.style.color = 'var(--muted)'}
                        >Remove</button>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => setStep(2)} style={{ marginTop: 24, background: 'var(--accent)', color: '#000', border: 'none', padding: '14px 32px', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.target.style.background = '#fff'}
                    onMouseLeave={e => e.target.style.background = 'var(--accent)'}
                  >Continue to Details →</button>
                </>
              )}
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: '2px', marginBottom: 24 }}>Your Details</div>
              {[{ key: 'name', label: 'Full Name', placeholder: 'John Doe', type: 'text' }, { key: 'email', label: 'Email Address', placeholder: 'john@example.com', type: 'email' }, { key: 'phone', label: 'Phone Number', placeholder: '+62 812 3456 7890', type: 'tel' }].map(f => (
                <div key={f.key} style={{ marginBottom: 20 }}>
                  <label style={labelStyle}>{f.label}</label>
                  <input name={f.key} type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={handleChange} style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
                <button onClick={() => setStep(1)} style={{ background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '14px 24px', fontSize: 13, transition: 'border-color 0.2s' }}>← Back</button>
                <button onClick={() => setStep(3)} disabled={!form.name || !form.email} style={{ background: 'var(--accent)', color: '#000', border: 'none', padding: '14px 32px', fontWeight: 700, fontSize: 13, letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s', opacity: !form.name || !form.email ? 0.4 : 1 }}>Continue to Payment →</button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, letterSpacing: '2px', marginBottom: 24 }}>Payment</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                {['💳 Credit / Debit Card', '🏦 Bank Transfer', '📱 GoPay / OVO / DANA', '🏪 Convenience Store'].map((m, i) => (
                  <label key={m} style={{ display: 'flex', alignItems: 'center', gap: 12, border: '1px solid var(--border)', padding: '14px 18px', cursor: 'pointer', fontSize: 14, transition: 'border-color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <input type="radio" name="pay" defaultChecked={i === 0} style={{ accentColor: 'var(--accent)' }} />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Card Number</label>
                <input style={inputStyle} placeholder="1234 5678 9012 3456" onFocus={e => e.target.style.borderColor = 'var(--accent)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Expiry</label>
                  <input style={inputStyle} placeholder="MM / YY" onFocus={e => e.target.style.borderColor = 'var(--accent)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>CVV</label>
                  <input style={inputStyle} placeholder="123" onFocus={e => e.target.style.borderColor = 'var(--accent)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
                <button onClick={() => setStep(2)} style={{ background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '14px 24px', fontSize: 13 }}>← Back</button>
                <button onClick={handlePay} disabled={loading} style={{ background: 'var(--accent)', color: '#000', border: 'none', padding: '16px 36px', fontWeight: 800, fontSize: 14, letterSpacing: '1px', textTransform: 'uppercase', transition: 'all 0.2s', opacity: loading ? 0.7 : 1 }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#fff'; }}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
                >{loading ? 'Processing...' : `Pay ${formatPriceFull(grandTotal)} →`}</button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div style={{ width: 320, flexShrink: 0, background: 'var(--card)', border: '1px solid var(--border)', padding: 24, position: 'sticky', top: 90 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, letterSpacing: '2px', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>Order Summary</div>
          {cart.map(item => (
            <div key={`${item.eventId}-${item.ticketName}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, gap: 12 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{item.eventTitle}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{item.ticketName} ×{item.qty}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--accent)', flexShrink: 0 }}>{formatPrice(item.price * item.qty)}</div>
            </div>
          ))}
          <div style={{ height: 1, background: 'var(--border)', margin: '16px 0' }} />
          {[['Subtotal', formatPriceFull(total)], ['Booking Fee (5%)', formatPriceFull(bookingFee)]].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>
              <span>{k}</span><span>{v}</span>
            </div>
          ))}
          <div style={{ height: 1, background: 'var(--border)', margin: '16px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, letterSpacing: '2px', textTransform: 'uppercase' }}>Total</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--accent)' }}>{formatPrice(grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
