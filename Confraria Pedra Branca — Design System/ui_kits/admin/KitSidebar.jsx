// Confraria Pedra Branca — Admin Sidebar (UI kit recreation)
function KitSidebar({ active, onNavigate, role = 'admin' }) {
  const I = (n) => React.createElement('i', { 'data-lucide': n, style: { width: 20, height: 20, flexShrink: 0 } });

  const meu = [
    { path: 'profile', icon: 'user', label: 'Meu Perfil' },
    { path: 'members', icon: 'users', label: 'Membros' },
  ];
  const admin = role === 'admin' ? [
    { path: 'companies', icon: 'building-2', label: 'Empresas' },
    { path: 'groups', icon: 'coins', label: 'Grupos e Cotas' },
    { path: 'transactions', icon: 'trending-up', label: 'Transações' },
    { path: 'events', icon: 'calendar', label: 'Eventos' },
    { path: 'prospects', icon: 'user-check', label: 'Interessados' },
    { path: 'pre-register', icon: 'user-plus', label: 'Pré-Cadastro' },
  ] : [];

  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  const item = (it) => {
    const on = active === it.path;
    return (
      <a key={it.path} onClick={() => onNavigate(it.path)}
        style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px',
          borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 500,
          color: on ? 'var(--sidebar-active-foreground)' : 'var(--sidebar-foreground)',
          background: on ? 'var(--sidebar-active)' : 'transparent',
          transition: 'background var(--dur-base) var(--ease-smooth)',
        }}
        onMouseEnter={(e) => { if (!on) e.currentTarget.style.background = 'var(--sidebar-hover)'; }}
        onMouseLeave={(e) => { if (!on) e.currentTarget.style.background = 'transparent'; }}
      >
        {I(it.icon)}<span>{it.label}</span>
      </a>
    );
  };

  const sectionLabel = (t) => (
    <span style={{ padding: '4px 12px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--text-faint)' }}>{t}</span>
  );

  return (
    <aside style={{
      width: 256, flexShrink: 0, height: '100%', display: 'flex', flexDirection: 'column',
      background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)',
    }}>
      <div style={{ height: 96, padding: 16, borderBottom: '1px solid var(--sidebar-border)', display: 'flex', alignItems: 'center' }}>
        <img src="../../assets/logos/logo_confraria_br.png" alt="Confraria Pedra Branca" style={{ height: 56, width: 'auto', objectFit: 'contain' }} />
      </div>
      <nav style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
        {sectionLabel('Meu Espaço')}
        {meu.map(item)}
        {admin.length > 0 && (
          <>
            <div style={{ margin: '12px 12px 4px', borderTop: '1px solid var(--sidebar-border)' }} />
            {sectionLabel('Administração')}
            {admin.map(item)}
          </>
        )}
        <div style={{ marginTop: 'auto', paddingTop: 12 }}>
          <a onClick={() => onNavigate('logout')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 500, color: 'var(--sidebar-foreground)' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--sidebar-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
            {I('log-out')}<span>Sair</span>
          </a>
        </div>
      </nav>
    </aside>
  );
}
window.KitSidebar = KitSidebar;
