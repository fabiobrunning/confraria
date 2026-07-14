/* @ds-bundle: {"format":3,"namespace":"DesignSystem_fb20fd","components":[{"name":"Avatar","sourcePath":"components/core/Avatar.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"Card","sourcePath":"components/core/Card.jsx"},{"name":"CardHeader","sourcePath":"components/core/Card.jsx"},{"name":"CardTitle","sourcePath":"components/core/Card.jsx"},{"name":"CardDescription","sourcePath":"components/core/Card.jsx"},{"name":"CardContent","sourcePath":"components/core/Card.jsx"},{"name":"CardFooter","sourcePath":"components/core/Card.jsx"},{"name":"Input","sourcePath":"components/core/Input.jsx"},{"name":"StatCard","sourcePath":"components/core/StatCard.jsx"},{"name":"Switch","sourcePath":"components/core/Switch.jsx"},{"name":"Tabs","sourcePath":"components/core/Tabs.jsx"}],"sourceHashes":{"components/core/Avatar.jsx":"603c6a654d26","components/core/Badge.jsx":"4af224da85eb","components/core/Button.jsx":"cd668861420f","components/core/Card.jsx":"a0d9bd2c2c7f","components/core/Input.jsx":"d9d34f708467","components/core/StatCard.jsx":"ae2f42e881af","components/core/Switch.jsx":"cc3f4929db9a","components/core/Tabs.jsx":"895b7b0f6f32","ui_kits/admin/KitGroups.jsx":"85b8092f923d","ui_kits/admin/KitLogin.jsx":"4966fb315732","ui_kits/admin/KitSidebar.jsx":"b4e862283d65","ui_kits/admin/KitViews.jsx":"1f03bb4fa8bf"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.DesignSystem_fb20fd = window.DesignSystem_fb20fd || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Avatar
 * Round member avatar. Shows image or initials on a gold-tinted surface.
 */
function Avatar({
  src,
  name = '',
  size = 40,
  style = {},
  ...props
}) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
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
      ...style
    }
  }, props), src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: name,
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : initials || '?');
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Badge (minimal / clean)
 * Subtle tinted pills: soft translucent fill + colored text + hairline ring,
 * rather than heavy solid blocks. Quieter, more refined.
 */
function Badge({
  variant = 'default',
  children,
  style = {},
  ...props
}) {
  const variants = {
    default: {
      background: 'rgba(189,169,112,.14)',
      color: 'var(--gold-300)',
      border: '1px solid rgba(189,169,112,.28)'
    },
    accent: {
      background: 'rgba(164,189,232,.12)',
      color: 'var(--blue-300)',
      border: '1px solid rgba(164,189,232,.24)'
    },
    secondary: {
      background: 'rgba(255,255,255,.06)',
      color: 'var(--text-body)',
      border: '1px solid rgba(255,255,255,.12)'
    },
    success: {
      background: 'rgba(138,214,166,.13)',
      color: 'var(--success)',
      border: '1px solid rgba(138,214,166,.26)'
    },
    destructive: {
      background: 'rgba(240,190,190,.12)',
      color: 'var(--destructive)',
      border: '1px solid rgba(240,190,190,.26)'
    },
    warning: {
      background: 'rgba(205,185,138,.12)',
      color: 'var(--gold-300)',
      border: '1px solid rgba(205,185,138,.24)'
    },
    outline: {
      background: 'transparent',
      color: 'var(--text-faint)',
      border: '1px solid rgba(255,255,255,.14)'
    },
    solid: {
      background: 'var(--gold-500)',
      color: '#0c0a09',
      border: '1px solid transparent'
    }
  };
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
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
      ...style
    }
  }, props), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Button (minimal / clean)
 * Refined, low-chrome buttons: hairline borders, restrained fills, dark text
 * on gold for legibility, crisp 10px radius, no heavy shadows.
 * Variants: default (gold), accent (deep blue), secondary (subtle neutral),
 * outline, ghost, link, destructive.
 */
function Button({
  variant = 'default',
  size = 'default',
  disabled = false,
  children,
  style = {},
  ...props
}) {
  const [hover, setHover] = React.useState(false);
  const sizes = {
    sm: {
      height: 34,
      padding: '0 14px',
      fontSize: 13
    },
    default: {
      height: 40,
      padding: '0 18px',
      fontSize: 14
    },
    lg: {
      height: 46,
      padding: '0 26px',
      fontSize: 15
    },
    icon: {
      height: 38,
      width: 38,
      padding: 0,
      fontSize: 14
    }
  };
  const variants = {
    default: {
      base: {
        background: 'var(--gold-500)',
        color: '#0c0a09',
        border: '1px solid transparent'
      },
      hover: {
        background: 'var(--gold-400)'
      }
    },
    accent: {
      base: {
        background: 'var(--accent)',
        color: '#fff',
        border: '1px solid rgba(255,255,255,.08)'
      },
      hover: {
        background: '#323d50'
      }
    },
    secondary: {
      base: {
        background: 'rgba(255,255,255,.06)',
        color: 'var(--text-body)',
        border: '1px solid rgba(255,255,255,.10)'
      },
      hover: {
        background: 'rgba(255,255,255,.10)'
      }
    },
    success: {
      base: {
        background: 'var(--success)',
        color: '#0c0a09',
        border: '1px solid transparent'
      },
      hover: {
        background: '#7ccc99'
      }
    },
    destructive: {
      base: {
        background: 'transparent',
        color: 'var(--destructive)',
        border: '1px solid rgba(240,190,190,.32)'
      },
      hover: {
        background: 'rgba(240,190,190,.10)'
      }
    },
    outline: {
      base: {
        background: 'transparent',
        color: 'var(--text-body)',
        border: '1px solid rgba(255,255,255,.14)'
      },
      hover: {
        background: 'rgba(255,255,255,.05)'
      }
    },
    ghost: {
      base: {
        background: 'transparent',
        color: 'var(--text-faint)',
        border: '1px solid transparent'
      },
      hover: {
        background: 'rgba(255,255,255,.05)',
        color: 'var(--text-body)'
      }
    },
    link: {
      base: {
        background: 'transparent',
        color: 'var(--gold-400)',
        border: 'none',
        height: 'auto',
        padding: 0
      },
      hover: {
        color: 'var(--gold-300)'
      }
    }
  };
  const v = variants[variant];
  return /*#__PURE__*/React.createElement("button", _extends({
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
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
      ...style
    }
  }, props), children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Card (minimal / clean)
 * Quiet surface: subtle translucent fill, hairline border, soft minimal shadow,
 * 14px radius, airy padding. No heavy elevation.
 * Compose with CardHeader / CardTitle / CardDescription / CardContent / CardFooter.
 */
function Card({
  children,
  style = {},
  hover = false,
  ...props
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      background: 'rgba(255,255,255,.025)',
      color: 'var(--text-body)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 14,
      boxShadow: '0 1px 0 rgba(255,255,255,.03) inset',
      transition: hover ? 'border-color var(--dur-base) var(--ease-smooth), background var(--dur-base) var(--ease-smooth)' : 'none',
      ...style
    }
  }, props), children);
}
function CardHeader({
  children,
  style = {},
  ...props
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      padding: 'var(--space-6)',
      ...style
    }
  }, props), children);
}
function CardTitle({
  children,
  style = {},
  ...props
}) {
  return /*#__PURE__*/React.createElement("h3", _extends({
    style: {
      margin: 0,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-lg)',
      fontWeight: 500,
      lineHeight: 1.2,
      letterSpacing: '-0.005em',
      ...style
    }
  }, props), children);
}
function CardDescription({
  children,
  style = {},
  ...props
}) {
  return /*#__PURE__*/React.createElement("p", _extends({
    style: {
      margin: 0,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-faint)',
      ...style
    }
  }, props), children);
}
function CardContent({
  children,
  style = {},
  ...props
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      padding: 'var(--space-6)',
      paddingTop: 0,
      ...style
    }
  }, props), children);
}
function CardFooter({
  children,
  style = {},
  ...props
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 'var(--space-6)',
      paddingTop: 0,
      ...style
    }
  }, props), children);
}
Object.assign(__ds_scope, { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Card.jsx", error: String((e && e.message) || e) }); }

// components/core/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Input
 * Text field. Dark fill, subtle border, gold/lilac focus ring via box-shadow.
 * Optional label and error message.
 */
function Input({
  label,
  error,
  style = {},
  id,
  ...props
}) {
  const [focused, setFocused] = React.useState(false);
  const inputId = id || (label ? `in-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      width: '100%'
    }
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: inputId,
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 13,
      fontWeight: 500,
      color: 'var(--text-faint)',
      letterSpacing: '.01em'
    }
  }, label), /*#__PURE__*/React.createElement("input", _extends({
    id: inputId,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    style: {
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
      ...style
    }
  }, props)), error && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-xs)',
      color: 'var(--destructive)'
    }
  }, error));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Input.jsx", error: String((e && e.message) || e) }); }

// components/core/StatCard.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — StatCard
 * Dashboard metric tile: small title + icon, big number. Mirrors the app's
 * dashboard StatCard. `accent` tints the icon (gold / success / blue).
 */
function StatCard({
  title,
  value,
  icon,
  accent = 'gold',
  style = {},
  ...props
}) {
  const accents = {
    gold: 'var(--gold-500)',
    success: 'var(--success)',
    blue: 'var(--blue-300)',
    lilac: 'var(--lilac-300)'
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      background: 'rgba(255,255,255,.025)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 14,
      padding: '20px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      ...style
    }
  }, props), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 400,
      color: 'var(--text-faint)',
      letterSpacing: '.01em'
    }
  }, title), /*#__PURE__*/React.createElement("span", {
    style: {
      color: accents[accent],
      display: 'inline-flex',
      opacity: .9
    }
  }, icon)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 32,
      fontWeight: 500,
      lineHeight: 1,
      fontFamily: 'var(--font-sans)',
      letterSpacing: '-0.02em'
    }
  }, value));
}
Object.assign(__ds_scope, { StatCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/StatCard.jsx", error: String((e && e.message) || e) }); }

// components/core/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Switch
 * On/off toggle. Gold track when on, lilac focus.
 */
function Switch({
  checked: controlled,
  defaultChecked = false,
  onChange,
  disabled = false,
  style = {},
  ...props
}) {
  const [internal, setInternal] = React.useState(defaultChecked);
  const checked = controlled !== undefined ? controlled : internal;
  const toggle = () => {
    if (disabled) return;
    if (controlled === undefined) setInternal(!checked);
    onChange && onChange(!checked);
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    role: "switch",
    "aria-checked": checked,
    onClick: toggle,
    disabled: disabled,
    style: {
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
      ...style
    }
  }, props), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 20,
      height: 20,
      borderRadius: '50%',
      background: '#fff',
      boxShadow: 'var(--shadow-sm)',
      transform: checked ? 'translateX(20px)' : 'translateX(0)',
      transition: 'transform var(--dur-base) var(--ease-bounce)'
    }
  }));
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Switch.jsx", error: String((e && e.message) || e) }); }

// components/core/Tabs.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Confraria Pedra Branca — Tabs
 * Simple controlled/uncontrolled tab bar with a gold active indicator.
 * Pass `tabs` = [{ value, label }] and render content yourself by reading
 * `value` from onChange, or use defaultValue for a self-contained demo.
 */
function Tabs({
  tabs = [],
  value: controlled,
  defaultValue,
  onChange,
  style = {},
  ...props
}) {
  const [internal, setInternal] = React.useState(defaultValue ?? (tabs[0] && tabs[0].value));
  const active = controlled !== undefined ? controlled : internal;
  const select = v => {
    if (controlled === undefined) setInternal(v);
    onChange && onChange(v);
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'inline-flex',
      gap: 4,
      padding: 4,
      background: 'rgba(255,255,255,.04)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 12,
      ...style
    }
  }, props), tabs.map(t => {
    const on = t.value === active;
    return /*#__PURE__*/React.createElement("button", {
      key: t.value,
      type: "button",
      onClick: () => select(t.value),
      style: {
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
        transition: 'background var(--dur-base) var(--ease-smooth), color var(--dur-base) var(--ease-smooth)'
      }
    }, t.icon, t.label);
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Tabs.jsx", error: String((e && e.message) || e) }); }

// ui_kits/admin/KitGroups.jsx
try { (() => {
// Confraria Pedra Branca — Grupos e Cotas view (consortium groups)
function KitGroups() {
  const {
    Badge,
    Button,
    Card
  } = window.DesignSystem_fb20fd;
  const I = (n, s = 16) => React.createElement('i', {
    'data-lucide': n,
    style: {
      width: s,
      height: s
    }
  });
  React.useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  });
  const groups = [{
    name: 'Grupo Imóveis 01',
    credit: 'R$ 250.000',
    quotas: 60,
    filled: 48,
    draw: '15/07'
  }, {
    name: 'Grupo Automóveis 03',
    credit: 'R$ 90.000',
    quotas: 40,
    filled: 40,
    draw: '15/07'
  }, {
    name: 'Grupo Serviços 02',
    credit: 'R$ 40.000',
    quotas: 30,
    filled: 18,
    draw: '20/07'
  }];
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 16,
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontSize: 30,
      fontWeight: 700,
      letterSpacing: '-0.01em'
    }
  }, "Grupos e Cotas"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      fontSize: 15,
      color: 'var(--text-faint)'
    }
  }, "Gest\xE3o dos grupos de cons\xF3rcio e sorteios")), /*#__PURE__*/React.createElement(Button, {
    variant: "accent"
  }, I('plus'), " Novo Grupo")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 16
    }
  }, groups.map(g => {
    const pct = Math.round(g.filled / g.quotas * 100);
    const full = g.filled === g.quotas;
    return /*#__PURE__*/React.createElement(Card, {
      key: g.name,
      style: {
        padding: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 44,
        height: 44,
        borderRadius: 12,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(189,169,112,.15)',
        color: 'var(--gold-500)'
      }
    }, I('coins', 22)), /*#__PURE__*/React.createElement(Badge, {
      variant: full ? 'success' : 'warning'
    }, full ? 'Completo' : 'Aberto')), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 17,
        fontWeight: 600
      }
    }, g.name), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: 'var(--text-faint)',
        marginTop: 3
      }
    }, "Cr\xE9dito ", g.credit)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 12,
        color: 'var(--text-faint)',
        marginBottom: 6
      }
    }, /*#__PURE__*/React.createElement("span", null, g.filled, " / ", g.quotas, " cotas"), /*#__PURE__*/React.createElement("span", null, pct, "%")), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 7,
        borderRadius: 4,
        background: 'var(--surface-muted)',
        overflow: 'hidden'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: pct + '%',
        height: '100%',
        background: full ? 'var(--success)' : 'var(--gold-500)',
        borderRadius: 4
      }
    }))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 13,
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: 14
      }
    }, I('calendar', 15), " Pr\xF3ximo sorteio \xB7 ", g.draw));
  })));
}
window.KitGroups = KitGroups;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin/KitGroups.jsx", error: String((e && e.message) || e) }); }

// ui_kits/admin/KitLogin.jsx
try { (() => {
// Confraria Pedra Branca — Login screen (UI kit recreation)
function KitLogin({
  onLogin
}) {
  const {
    Button,
    Input
  } = window.DesignSystem_fb20fd;
  const [showPw, setShowPw] = React.useState(false);
  React.useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  });
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#000',
      padding: 24
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      maxWidth: 400,
      background: '#fff',
      borderRadius: 'var(--radius)',
      boxShadow: 'var(--shadow-2xl)',
      padding: '40px 32px',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logos/icone_pr.png",
    alt: "Confraria",
    style: {
      height: 72,
      width: 'auto',
      margin: '0 auto 18px'
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      textTransform: 'uppercase',
      letterSpacing: '.05em',
      fontSize: 26,
      color: '#111'
    }
  }, "Confraria Pedra Branca"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '8px 0 28px',
      fontFamily: 'var(--font-serif)',
      fontSize: 17,
      color: '#666'
    }
  }, "Sistema de Gest\xE3o de Cons\xF3rcios"), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      onLogin();
    },
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 18,
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: '#374151'
    }
  }, "Telefone"), /*#__PURE__*/React.createElement("input", {
    defaultValue: "(48) 99876-5432",
    style: {
      height: 42,
      padding: '0 12px',
      borderRadius: 'var(--radius-md)',
      border: '1px solid #d1d5db',
      background: '#fff',
      color: '#111',
      fontSize: 14,
      fontFamily: 'var(--font-sans)',
      outline: 'none'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: '#374151'
    }
  }, "Senha"), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: showPw ? 'text' : 'password',
    defaultValue: "senha1234",
    style: {
      width: '100%',
      height: 42,
      padding: '0 40px 0 12px',
      borderRadius: 'var(--radius-md)',
      border: '1px solid #d1d5db',
      background: '#fff',
      color: '#111',
      fontSize: 14,
      fontFamily: 'var(--font-sans)',
      outline: 'none',
      boxSizing: 'border-box'
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setShowPw(!showPw),
    style: {
      position: 'absolute',
      right: 12,
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": showPw ? 'eye-off' : 'eye',
    style: {
      width: 16,
      height: 16
    }
  })))), /*#__PURE__*/React.createElement(Button, {
    type: "submit",
    variant: "accent",
    style: {
      width: '100%',
      height: 44
    }
  }, "Entrar"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("a", {
    style: {
      fontSize: 14,
      color: 'var(--accent)',
      fontWeight: 500,
      cursor: 'pointer'
    }
  }, "Esqueci a senha")))));
}
window.KitLogin = KitLogin;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin/KitLogin.jsx", error: String((e && e.message) || e) }); }

// ui_kits/admin/KitSidebar.jsx
try { (() => {
// Confraria Pedra Branca — Admin Sidebar (UI kit recreation)
function KitSidebar({
  active,
  onNavigate,
  role = 'admin'
}) {
  const I = n => React.createElement('i', {
    'data-lucide': n,
    style: {
      width: 20,
      height: 20,
      flexShrink: 0
    }
  });
  const meu = [{
    path: 'profile',
    icon: 'user',
    label: 'Meu Perfil'
  }, {
    path: 'members',
    icon: 'users',
    label: 'Membros'
  }];
  const admin = role === 'admin' ? [{
    path: 'companies',
    icon: 'building-2',
    label: 'Empresas'
  }, {
    path: 'groups',
    icon: 'coins',
    label: 'Grupos e Cotas'
  }, {
    path: 'transactions',
    icon: 'trending-up',
    label: 'Transações'
  }, {
    path: 'events',
    icon: 'calendar',
    label: 'Eventos'
  }, {
    path: 'prospects',
    icon: 'user-check',
    label: 'Interessados'
  }, {
    path: 'pre-register',
    icon: 'user-plus',
    label: 'Pré-Cadastro'
  }] : [];
  React.useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  });
  const item = it => {
    const on = active === it.path;
    return /*#__PURE__*/React.createElement("a", {
      key: it.path,
      onClick: () => onNavigate(it.path),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '9px 12px',
        borderRadius: 10,
        cursor: 'pointer',
        fontSize: 14,
        fontWeight: 500,
        color: on ? 'var(--sidebar-active-foreground)' : 'var(--sidebar-foreground)',
        background: on ? 'var(--sidebar-active)' : 'transparent',
        transition: 'background var(--dur-base) var(--ease-smooth)'
      },
      onMouseEnter: e => {
        if (!on) e.currentTarget.style.background = 'var(--sidebar-hover)';
      },
      onMouseLeave: e => {
        if (!on) e.currentTarget.style.background = 'transparent';
      }
    }, I(it.icon), /*#__PURE__*/React.createElement("span", null, it.label));
  };
  const sectionLabel = t => /*#__PURE__*/React.createElement("span", {
    style: {
      padding: '4px 12px',
      fontSize: 11,
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '.1em',
      color: 'var(--text-faint)'
    }
  }, t);
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 256,
      flexShrink: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--sidebar-border)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 96,
      padding: 16,
      borderBottom: '1px solid var(--sidebar-border)',
      display: 'flex',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logos/logo_confraria_br.png",
    alt: "Confraria Pedra Branca",
    style: {
      height: 56,
      width: 'auto',
      objectFit: 'contain'
    }
  })), /*#__PURE__*/React.createElement("nav", {
    style: {
      flex: 1,
      padding: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      overflowY: 'auto'
    }
  }, sectionLabel('Meu Espaço'), meu.map(item), admin.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      margin: '12px 12px 4px',
      borderTop: '1px solid var(--sidebar-border)'
    }
  }), sectionLabel('Administração'), admin.map(item)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto',
      paddingTop: 12
    }
  }, /*#__PURE__*/React.createElement("a", {
    onClick: () => onNavigate('logout'),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '9px 12px',
      borderRadius: 10,
      cursor: 'pointer',
      fontSize: 14,
      fontWeight: 500,
      color: 'var(--sidebar-foreground)'
    },
    onMouseEnter: e => e.currentTarget.style.background = 'var(--sidebar-hover)',
    onMouseLeave: e => e.currentTarget.style.background = 'transparent'
  }, I('log-out'), /*#__PURE__*/React.createElement("span", null, "Sair")))));
}
window.KitSidebar = KitSidebar;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin/KitSidebar.jsx", error: String((e && e.message) || e) }); }

// ui_kits/admin/KitViews.jsx
try { (() => {
// Confraria Pedra Branca — Dashboard & Members views (UI kit recreation)

function PageHeader({
  title,
  description
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontSize: 30,
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: 'var(--text-body)'
    }
  }, title), description && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      fontSize: 15,
      color: 'var(--text-faint)'
    }
  }, description));
}
function KitDashboard() {
  const {
    StatCard,
    Card,
    CardHeader,
    CardTitle,
    CardContent
  } = window.DesignSystem_fb20fd;
  const I = (n, s = 20) => React.createElement('i', {
    'data-lucide': n,
    style: {
      width: s,
      height: s
    }
  });
  React.useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  });
  const stats = [{
    title: 'Total de Membros',
    value: 128,
    icon: 'users',
    accent: 'gold'
  }, {
    title: 'Empresas Cadastradas',
    value: 64,
    icon: 'building-2',
    accent: 'gold'
  }, {
    title: 'Grupos de Consórcio',
    value: 12,
    icon: 'layers',
    accent: 'success'
  }, {
    title: 'Cotas Ativas',
    value: 340,
    icon: 'trending-up',
    accent: 'blue'
  }];
  const biz = [{
    label: 'Negócios Fechados',
    value: 'R$ 1,2M',
    icon: 'handshake',
    accent: 'success'
  }, {
    label: 'Transações no Mês',
    value: 47,
    icon: 'arrow-left-right',
    accent: 'lilac'
  }, {
    label: 'Ticket Médio',
    value: 'R$ 25,6k',
    icon: 'receipt',
    accent: 'gold'
  }];
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PageHeader, {
    title: "Dashboard",
    description: "Vis\xE3o geral do sistema de cons\xF3rcios"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 16
    }
  }, stats.map(s => /*#__PURE__*/React.createElement(StatCard, {
    key: s.title,
    title: s.title,
    value: s.value,
    accent: s.accent,
    icon: I(s.icon)
  }))), /*#__PURE__*/React.createElement(Card, {
    style: {
      marginTop: 20
    }
  }, /*#__PURE__*/React.createElement(CardHeader, null, /*#__PURE__*/React.createElement(CardTitle, null, "Bem-vindo ao Sistema")), /*#__PURE__*/React.createElement(CardContent, null, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      color: 'var(--text-faint)',
      lineHeight: 1.6
    }
  }, "Este \xE9 o sistema de gest\xE3o de cons\xF3rcios da Confraria Pedra Branca. Use o menu lateral para navegar entre as diferentes se\xE7\xF5es do sistema."))), /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: '28px 0 14px',
      fontSize: 20,
      fontWeight: 600
    }
  }, "Transa\xE7\xF5es de Neg\xF3cios"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 16
    }
  }, biz.map(b => {
    const tint = {
      success: 'var(--success)',
      lilac: 'var(--lilac-300)',
      gold: 'var(--gold-500)'
    }[b.accent];
    return /*#__PURE__*/React.createElement("div", {
      key: b.label,
      style: {
        background: 'var(--surface-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-md)',
        padding: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 48,
        height: 48,
        borderRadius: 12,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255,255,255,.04)',
        color: tint
      }
    }, I(b.icon, 22)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 24,
        fontWeight: 700,
        lineHeight: 1
      }
    }, b.value), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: 'var(--text-faint)',
        marginTop: 4
      }
    }, b.label)));
  })));
}
window.KitDashboard = KitDashboard;
function KitMembers() {
  const {
    Avatar,
    Badge,
    Button,
    Tabs
  } = window.DesignSystem_fb20fd;
  const [q, setQ] = React.useState('');
  const I = (n, s = 16) => React.createElement('i', {
    'data-lucide': n,
    style: {
      width: s,
      height: s
    }
  });
  React.useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
  });
  const members = [{
    name: 'Fábio Brunning',
    phone: '(48) 99876-5432',
    city: 'Palhoça · SC',
    role: 'admin',
    status: 'Ativo'
  }, {
    name: 'Ana Carolina Lima',
    phone: '(48) 99123-4567',
    city: 'Florianópolis · SC',
    role: 'member',
    status: 'Ativo'
  }, {
    name: 'Ricardo Mendes',
    phone: '(47) 98765-1234',
    city: 'Joinville · SC',
    role: 'member',
    status: 'Ativo'
  }, {
    name: 'Juliana Pacheco',
    phone: '(48) 99654-3210',
    city: 'São José · SC',
    role: 'member',
    status: 'Contemplada'
  }, {
    name: 'Marcelo Tavares',
    phone: '(48) 98321-7654',
    city: 'Biguaçu · SC',
    role: 'member',
    status: 'Inativo'
  }, {
    name: 'Beatriz Souza',
    phone: '(48) 99012-8765',
    city: 'Palhoça · SC',
    role: 'member',
    status: 'Ativo'
  }];
  const filtered = members.filter(m => m.name.toLowerCase().includes(q.toLowerCase()));
  const statusVariant = {
    'Ativo': 'success',
    'Contemplada': 'default',
    'Inativo': 'destructive'
  };
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 16,
      marginBottom: 24
    }
  }, /*#__PURE__*/React.createElement(PageHeader, {
    title: "Membros",
    description: "Diret\xF3rio de associados da Confraria"
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "accent"
  }, I('user-plus'), " Novo Membro")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 18,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      flex: 1,
      minWidth: 220,
      maxWidth: 360
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "search",
    style: {
      width: 16,
      height: 16,
      position: 'absolute',
      left: 12,
      top: '50%',
      transform: 'translateY(-50%)',
      color: 'var(--text-faint)'
    }
  }), /*#__PURE__*/React.createElement("input", {
    value: q,
    onChange: e => setQ(e.target.value),
    placeholder: "Buscar membro...",
    style: {
      width: '100%',
      height: 40,
      padding: '0 12px 0 36px',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border)',
      background: 'rgba(62,64,68,.5)',
      color: 'var(--text-body)',
      fontSize: 14,
      fontFamily: 'var(--font-sans)',
      outline: 'none',
      boxSizing: 'border-box'
    }
  })), /*#__PURE__*/React.createElement(Tabs, {
    defaultValue: "todos",
    tabs: [{
      value: 'todos',
      label: 'Todos'
    }, {
      value: 'admin',
      label: 'Admins'
    }]
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-md)'
    }
  }, filtered.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: m.name,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '14px 20px',
      borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: m.name,
    size: 44
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      fontSize: 15
    }
  }, m.name), m.role === 'admin' && /*#__PURE__*/React.createElement(Badge, {
    variant: "default"
  }, "Admin")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: 'var(--text-faint)',
      marginTop: 2
    }
  }, m.phone, " \xB7 ", m.city)), /*#__PURE__*/React.createElement(Badge, {
    variant: statusVariant[m.status]
  }, m.status), /*#__PURE__*/React.createElement("button", {
    style: {
      background: 'none',
      border: 'none',
      color: 'var(--text-faint)',
      cursor: 'pointer',
      display: 'flex',
      padding: 6
    }
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "chevron-right",
    style: {
      width: 18,
      height: 18
    }
  })))), filtered.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 40,
      textAlign: 'center',
      color: 'var(--text-faint)'
    }
  }, "Nenhum membro encontrado.")));
}
window.KitMembers = KitMembers;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin/KitViews.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.CardHeader = __ds_scope.CardHeader;

__ds_ns.CardTitle = __ds_scope.CardTitle;

__ds_ns.CardDescription = __ds_scope.CardDescription;

__ds_ns.CardContent = __ds_scope.CardContent;

__ds_ns.CardFooter = __ds_scope.CardFooter;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.StatCard = __ds_scope.StatCard;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
