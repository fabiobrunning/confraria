// Confraria Pedra Branca — Dashboard & Members views (UI kit recreation)

function PageHeader({ title, description }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-body)' }}>{title}</h1>
      {description && <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--text-faint)' }}>{description}</p>}
    </div>
  );
}

function KitDashboard() {
  const { StatCard, Card, CardHeader, CardTitle, CardContent } = window.DesignSystem_fb20fd;
  const I = (n, s = 20) => React.createElement('i', { 'data-lucide': n, style: { width: s, height: s } });
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  const stats = [
    { title: 'Total de Membros', value: 128, icon: 'users', accent: 'gold' },
    { title: 'Empresas Cadastradas', value: 64, icon: 'building-2', accent: 'gold' },
    { title: 'Grupos de Consórcio', value: 12, icon: 'layers', accent: 'success' },
    { title: 'Cotas Ativas', value: 340, icon: 'trending-up', accent: 'blue' },
  ];
  const biz = [
    { label: 'Negócios Fechados', value: 'R$ 1,2M', icon: 'handshake', accent: 'success' },
    { label: 'Transações no Mês', value: 47, icon: 'arrow-left-right', accent: 'lilac' },
    { label: 'Ticket Médio', value: 'R$ 25,6k', icon: 'receipt', accent: 'gold' },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" description="Visão geral do sistema de consórcios" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {stats.map((s) => <StatCard key={s.title} title={s.title} value={s.value} accent={s.accent} icon={I(s.icon)} />)}
      </div>

      <Card style={{ marginTop: 20 }}>
        <CardHeader>
          <CardTitle>Bem-vindo ao Sistema</CardTitle>
        </CardHeader>
        <CardContent>
          <p style={{ margin: 0, color: 'var(--text-faint)', lineHeight: 1.6 }}>
            Este é o sistema de gestão de consórcios da Confraria Pedra Branca.
            Use o menu lateral para navegar entre as diferentes seções do sistema.
          </p>
        </CardContent>
      </Card>

      <h2 style={{ margin: '28px 0 14px', fontSize: 20, fontWeight: 600 }}>Transações de Negócios</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {biz.map((b) => {
          const tint = { success: 'var(--success)', lilac: 'var(--lilac-300)', gold: 'var(--gold-500)' }[b.accent];
          return (
            <div key={b.label} style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', padding: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,.04)', color: tint }}>{I(b.icon, 22)}</span>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1 }}>{b.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text-faint)', marginTop: 4 }}>{b.label}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
window.KitDashboard = KitDashboard;

function KitMembers() {
  const { Avatar, Badge, Button, Tabs } = window.DesignSystem_fb20fd;
  const [q, setQ] = React.useState('');
  const I = (n, s = 16) => React.createElement('i', { 'data-lucide': n, style: { width: s, height: s } });
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  const members = [
    { name: 'Fábio Brunning', phone: '(48) 99876-5432', city: 'Palhoça · SC', role: 'admin', status: 'Ativo' },
    { name: 'Ana Carolina Lima', phone: '(48) 99123-4567', city: 'Florianópolis · SC', role: 'member', status: 'Ativo' },
    { name: 'Ricardo Mendes', phone: '(47) 98765-1234', city: 'Joinville · SC', role: 'member', status: 'Ativo' },
    { name: 'Juliana Pacheco', phone: '(48) 99654-3210', city: 'São José · SC', role: 'member', status: 'Contemplada' },
    { name: 'Marcelo Tavares', phone: '(48) 98321-7654', city: 'Biguaçu · SC', role: 'member', status: 'Inativo' },
    { name: 'Beatriz Souza', phone: '(48) 99012-8765', city: 'Palhoça · SC', role: 'member', status: 'Ativo' },
  ];
  const filtered = members.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()));
  const statusVariant = { 'Ativo': 'success', 'Contemplada': 'default', 'Inativo': 'destructive' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <PageHeader title="Membros" description="Diretório de associados da Confraria" />
        <Button variant="accent">{I('user-plus')} Novo Membro</Button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220, maxWidth: 360 }}>
          <i data-lucide="search" style={{ width: 16, height: 16, position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }}></i>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar membro..." style={{ width: '100%', height: 40, padding: '0 12px 0 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'rgba(62,64,68,.5)', color: 'var(--text-body)', fontSize: 14, fontFamily: 'var(--font-sans)', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <Tabs defaultValue="todos" tabs={[{ value: 'todos', label: 'Todos' }, { value: 'admin', label: 'Admins' }]} />
      </div>

      <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
        {filtered.map((m, i) => (
          <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)' }}>
            <Avatar name={m.name} size={44} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{m.name}</span>
                {m.role === 'admin' && <Badge variant="default">Admin</Badge>}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-faint)', marginTop: 2 }}>{m.phone} · {m.city}</div>
            </div>
            <Badge variant={statusVariant[m.status]}>{m.status}</Badge>
            <button style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', display: 'flex', padding: 6 }}>
              <i data-lucide="chevron-right" style={{ width: 18, height: 18 }}></i>
            </button>
          </div>
        ))}
        {filtered.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-faint)' }}>Nenhum membro encontrado.</div>}
      </div>
    </div>
  );
}
window.KitMembers = KitMembers;
