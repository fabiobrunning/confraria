import React from 'react';

/**
 * Confraria Pedra Branca — StatCard
 * Dashboard metric tile: small title + icon, big number. Mirrors the app's
 * dashboard StatCard. `accent` tints the icon (gold / success / blue).
 */
export function StatCard({ title, value, icon, accent = 'gold', style = {}, ...props }) {
  const accents = {
    gold: 'var(--gold-500)',
    success: 'var(--success)',
    blue: 'var(--blue-300)',
    lilac: 'var(--lilac-300)',
  };
  return (
    <div
      style={{
        background: 'rgba(255,255,255,.025)',
        border: '1px solid rgba(255,255,255,.08)',
        borderRadius: 14,
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        ...style,
      }}
      {...props}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-faint)', letterSpacing: '.01em' }}>{title}</span>
        <span style={{ color: accents[accent], display: 'inline-flex', opacity: .9 }}>{icon}</span>
      </div>
      <span style={{ fontSize: 32, fontWeight: 500, lineHeight: 1, fontFamily: 'var(--font-sans)', letterSpacing: '-0.02em' }}>{value}</span>
    </div>
  );
}
