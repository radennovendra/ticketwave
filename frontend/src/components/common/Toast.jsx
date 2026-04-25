import React from 'react';
import { useToast } from '../../hooks/useToast';

export default function Toast() {
  const { toast } = useToast();
  if (!toast) return null;
  return (
    <div style={{
      position: 'fixed', bottom: 32, right: 32, zIndex: 9999,
      background: 'var(--accent)', color: '#000',
      padding: '16px 28px', fontWeight: 700, fontSize: 13,
      letterSpacing: '1px', textTransform: 'uppercase',
      boxShadow: '0 8px 32px rgba(232,255,71,0.35)',
      animation: 'toastIn 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards',
    }}>
      {toast.message}
    </div>
  );
}
