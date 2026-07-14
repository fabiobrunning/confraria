import React from 'react';

/**
 * Confraria Pedra Branca — Avatar
 * Round member avatar. Shows image or initials on a gold-tinted surface.
 */
export function Avatar({ src, name = '', size = 40, style = {}, ...props }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 'var(--radius-pill)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(189, 169, 112, 0.18)',
        color: 'var(--gold-300)',
        fontFamily: 'var(--font-sans)',
        fontWeight: 'var(--fw-semibold)',
        fontSize: size * 0.38,
        flexShrink: 0,
        border: '1px solid rgba(189, 169, 112, 0.3)',
        ...style,
      }}
      {...props}
    >
      {src ? (
        <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        initials || '?'
      )}
    </div>
  );
}
