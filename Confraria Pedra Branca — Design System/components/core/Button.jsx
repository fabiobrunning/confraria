import React from 'react';

/**
 * Confraria Pedra Branca — Button (minimal / clean)
 * Refined, low-chrome buttons: hairline borders, restrained fills, dark text
 * on gold for legibility, crisp 10px radius, no heavy shadows.
 * Variants: default (gold), accent (deep blue), secondary (subtle neutral),
 * outline, ghost, link, destructive.
 */
export function Button({
  variant = 'default',
  size = 'default',
  disabled = false,
  children,
  style = {},
  ...props
}) {
  const [hover, setHover] = React.useState(false);

  const sizes = {
    sm: { height: 34, padding: '0 14px', fontSize: 13 },
    default: { height: 40, padding: '0 18px', fontSize: 14 },
    lg: { height: 46, padding: '0 26px', fontSize: 15 },
    icon: { height: 38, width: 38, padding: 0, fontSize: 14 },
  };

  const variants = {
    default: {
      base: { background: 'var(--gold-500)', color: '#0c0a09', border: '1px solid transparent' },
      hover: { background: 'var(--gold-400)' },
    },
    accent: {
      base: { background: 'var(--accent)', color: '#fff', border: '1px solid rgba(255,255,255,.08)' },
      hover: { background: '#323d50' },
    },
    secondary: {
      base: { background: 'rgba(255,255,255,.06)', color: 'var(--text-body)', border: '1px solid rgba(255,255,255,.10)' },
      hover: { background: 'rgba(255,255,255,.10)' },
    },
    success: {
      base: { background: 'var(--success)', color: '#0c0a09', border: '1px solid transparent' },
      hover: { background: '#7ccc99' },
    },
    destructive: {
      base: { background: 'transparent', color: 'var(--destructive)', border: '1px solid rgba(240,190,190,.32)' },
      hover: { background: 'rgba(240,190,190,.10)' },
    },
    outline: {
      base: { background: 'transparent', color: 'var(--text-body)', border: '1px solid rgba(255,255,255,.14)' },
      hover: { background: 'rgba(255,255,255,.05)' },
    },
    ghost: {
      base: { background: 'transparent', color: 'var(--text-faint)', border: '1px solid transparent' },
      hover: { background: 'rgba(255,255,255,.05)', color: 'var(--text-body)' },
    },
    link: {
      base: { background: 'transparent', color: 'var(--gold-400)', border: 'none', height: 'auto', padding: 0 },
      hover: { color: 'var(--gold-300)' },
    },
  };

  const v = variants[variant];

  return (
    <button
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-sans)',
        fontWeight: 500,
        letterSpacing: '.01em',
        borderRadius: 10,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        transition: 'background var(--dur-base) var(--ease-smooth), color var(--dur-base) var(--ease-smooth), border-color var(--dur-base) var(--ease-smooth)',
        ...sizes[size],
        ...v.base,
        ...(hover && !disabled ? v.hover : null),
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
}
