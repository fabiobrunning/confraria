import React from 'react';

/**
 * Confraria Pedra Branca — Badge (minimal / clean)
 * Subtle tinted pills: soft translucent fill + colored text + hairline ring,
 * rather than heavy solid blocks. Quieter, more refined.
 */
export function Badge({ variant = 'default', children, style = {}, ...props }) {
  const variants = {
    default: { background: 'rgba(189,169,112,.14)', color: 'var(--gold-300)', border: '1px solid rgba(189,169,112,.28)' },
    accent: { background: 'rgba(164,189,232,.12)', color: 'var(--blue-300)', border: '1px solid rgba(164,189,232,.24)' },
    secondary: { background: 'rgba(255,255,255,.06)', color: 'var(--text-body)', border: '1px solid rgba(255,255,255,.12)' },
    success: { background: 'rgba(138,214,166,.13)', color: 'var(--success)', border: '1px solid rgba(138,214,166,.26)' },
    destructive: { background: 'rgba(240,190,190,.12)', color: 'var(--destructive)', border: '1px solid rgba(240,190,190,.26)' },
    warning: { background: 'rgba(205,185,138,.12)', color: 'var(--gold-300)', border: '1px solid rgba(205,185,138,.24)' },
    outline: { background: 'transparent', color: 'var(--text-faint)', border: '1px solid rgba(255,255,255,.14)' },
    solid: { background: 'var(--gold-500)', color: '#0c0a09', border: '1px solid transparent' },
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontFamily: 'var(--font-sans)',
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1,
        letterSpacing: '.01em',
        padding: '4px 10px',
        borderRadius: 'var(--radius-pill)',
        whiteSpace: 'nowrap',
        ...variants[variant],
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
}
