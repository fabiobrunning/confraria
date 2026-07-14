import React from 'react';

/**
 * Confraria Pedra Branca — Input
 * Text field. Dark fill, subtle border, gold/lilac focus ring via box-shadow.
 * Optional label and error message.
 */
export function Input({ label, error, style = {}, id, ...props }) {
  const [focused, setFocused] = React.useState(false);
  const inputId = id || (label ? `in-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
      {label && (
        <label htmlFor={inputId} style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500, color: 'var(--text-faint)', letterSpacing: '.01em' }}>
          {label}
        </label>
      )}
      <input
        id={inputId}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          height: 42,
          padding: '0 14px',
          fontFamily: 'var(--font-sans)',
          fontSize: 14,
          color: 'var(--text-body)',
          background: 'rgba(255,255,255,.03)',
          border: `1px solid ${error ? 'var(--destructive)' : focused ? 'rgba(189,169,112,.55)' : 'rgba(255,255,255,.10)'}`,
          borderRadius: 10,
          outline: 'none',
          boxShadow: focused && !error ? '0 0 0 3px rgba(189,169,112,.14)' : 'none',
          transition: 'border-color var(--dur-fast) var(--ease-smooth), box-shadow var(--dur-fast) var(--ease-smooth)',
          ...style,
        }}
        {...props}
      />
      {error && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--destructive)' }}>{error}</span>}
    </div>
  );
}
