import React from 'react';

/**
 * Confraria Pedra Branca — Switch
 * On/off toggle. Gold track when on, lilac focus.
 */
export function Switch({ checked: controlled, defaultChecked = false, onChange, disabled = false, style = {}, ...props }) {
  const [internal, setInternal] = React.useState(defaultChecked);
  const checked = controlled !== undefined ? controlled : internal;

  const toggle = () => {
    if (disabled) return;
    if (controlled === undefined) setInternal(!checked);
    onChange && onChange(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={toggle}
      disabled={disabled}
      style={{
        width: 44,
        height: 24,
        flexShrink: 0,
        borderRadius: 'var(--radius-pill)',
        border: 'none',
        padding: 2,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        background: checked ? 'var(--primary)' : 'var(--surface-muted)',
        transition: 'background var(--dur-base) var(--ease-smooth)',
        display: 'inline-flex',
        alignItems: 'center',
        ...style,
      }}
      {...props}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: '#fff',
          boxShadow: 'var(--shadow-sm)',
          transform: checked ? 'translateX(20px)' : 'translateX(0)',
          transition: 'transform var(--dur-base) var(--ease-bounce)',
        }}
      />
    </button>
  );
}
