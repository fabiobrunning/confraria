// Confraria Pedra Branca — Grupos e Cotas view (consortium groups)
function KitGroups() {
  const { Badge, Button, Card } = window.DesignSystem_fb20fd;
  const I = (n, s = 16) => React.createElement('i', { 'data-lucide': n, style: { width: s, height: s } });
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  const groups = [
    { name: 'Grupo Imóveis 01', credit: 'R$ 250.000', quotas: 60, filled: 48, draw: '15/07' },
    { name: 'Grupo Automóveis 03', credit: 'R$ 90.000', quotas: 40, filled: 40, draw: '15/07' },
    { name: 'Grupo Serviços 02', credit: 'R$ 40.000', quotas: 30, filled: 18, draw: '20/07' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: '-0.01em' }}>Grupos e Cotas</h1>
          <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--text-faint)' }}>Gestão dos grupos de consórcio e sorteios</p>
        </div>
        <Button variant="accent">{I('plus')} Novo Grupo</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {groups.map((g) => {
          const pct = Math.round((g.filled / g.quotas) * 100);
          const full = g.filled === g.quotas;
          return (
            <Card key={g.name} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <span style={{ width: 44, height: 44, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(189,169,112,.15)', color: 'var(--gold-500)' }}>{I('coins', 22)}</span>
                <Badge variant={full ? 'success' : 'warning'}>{full ? 'Completo' : 'Aberto'}</Badge>
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 600 }}>{g.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-faint)', marginTop: 3 }}>Crédito {g.credit}</div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-faint)', marginBottom: 6 }}>
                  <span>{g.filled} / {g.quotas} cotas</span><span>{pct}%</span>
                </div>
                <div style={{ height: 7, borderRadius: 4, background: 'var(--surface-muted)', overflow: 'hidden' }}>
                  <div style={{ width: pct + '%', height: '100%', background: full ? 'var(--success)' : 'var(--gold-500)', borderRadius: 4 }} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
                {I('calendar', 15)} Próximo sorteio · {g.draw}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
window.KitGroups = KitGroups;
