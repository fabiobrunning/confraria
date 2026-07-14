import React from 'react';

/**
 * Confraria Pedra Branca — Card (minimal / clean)
 * Quiet surface: subtle translucent fill, hairline border, soft minimal shadow,
 * 14px radius, airy padding. No heavy elevation.
 * Compose with CardHeader / CardTitle / CardDescription / CardContent / CardFooter.
 */
export function Card({ children, style = {}, hover = false, ...props }) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,.025)',
        color: 'var(--text-body)',
        border: '1px solid rgba(255,255,255,.08)',
        borderRadius: 14,
        boxShadow: '0 1px 0 rgba(255,255,255,.03) inset',
        transition: hover ? 'border-color var(--dur-base) var(--ease-smooth), background var(--dur-base) var(--ease-smooth)' : 'none',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, style = {}, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 'var(--space-6)', ...style }} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, style = {}, ...props }) {
  return (
    <h3 style={{ margin: 0, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-lg)', fontWeight: 500, lineHeight: 1.2, letterSpacing: '-0.005em', ...style }} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, style = {}, ...props }) {
  return (
    <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-faint)', ...style }} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, style = {}, ...props }) {
  return (
    <div style={{ padding: 'var(--space-6)', paddingTop: 0, ...style }} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, style = {}, ...props }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'var(--space-6)', paddingTop: 0, ...style }} {...props}>
      {children}
    </div>
  );
}
