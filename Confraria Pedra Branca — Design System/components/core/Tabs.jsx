import React from 'react';

/**
 * Confraria Pedra Branca — Tabs
 * Simple controlled/uncontrolled tab bar with a gold active indicator.
 * Pass `tabs` = [{ value, label }] and render content yourself by reading
 * `value` from onChange, or use defaultValue for a self-contained demo.
 */
export function Tabs({ tabs = [], value: controlled, defaultValue, onChange, style = {}, ...props }) {
  const [internal, setInternal] = React.useState(defaultValue ?? (tabs[0] && tabs[0].value));
  const active = controlled !== undefined ? controlled : internal;

  const select = (v) => {
    if (controlled === undefined) setInternal(v);
    onChange && onChange(v);
  };

  return (
    <div
      style={{
        display: 'inline-flex',
        gap: 4,
        padding: 4,
        background: 'rgba(255,255,255,.04)',
        border: '1px solid rgba(255,255,255,.08)',
        borderRadius: 12,
        ...style,
      }}
      {...props}
    >
      {tabs.map((t) => {
        const on = t.value === active;
        return (
          <button
            key={t.value}
            type="button"
            onClick={() => select(t.value)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 16px',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-sm)',
              fontWeight: 500,
              background: on ? 'rgba(255,255,255,.92)' : 'transparent',
              color: on ? '#0c0a09' : 'var(--text-faint)',
              transition: 'background var(--dur-base) var(--ease-smooth), color var(--dur-base) var(--ease-smooth)',
            }}
          >
            {t.icon}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
