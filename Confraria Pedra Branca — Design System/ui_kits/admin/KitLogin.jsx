// Confraria Pedra Branca — Login screen (UI kit recreation)
function KitLogin({ onLogin }) {
  const { Button, Input } = window.DesignSystem_fb20fd;
  const [showPw, setShowPw] = React.useState(false);
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  return (
    <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000', padding: 24 }}>
      <div style={{
        width: '100%', maxWidth: 400, background: '#fff', borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-2xl)', padding: '40px 32px', textAlign: 'center',
      }}>
        <img src="../../assets/logos/icone_pr.png" alt="Confraria" style={{ height: 72, width: 'auto', margin: '0 auto 18px' }} />
        <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '.05em', fontSize: 26, color: '#111' }}>Confraria Pedra Branca</h1>
        <p style={{ margin: '8px 0 28px', fontFamily: 'var(--font-serif)', fontSize: 17, color: '#666' }}>Sistema de Gestão de Consórcios</p>

        <form onSubmit={(e) => { e.preventDefault(); onLogin(); }} style={{ display: 'flex', flexDirection: 'column', gap: 18, textAlign: 'left' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>Telefone</label>
            <input defaultValue="(48) 99876-5432" style={{ height: 42, padding: '0 12px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', background: '#fff', color: '#111', fontSize: 14, fontFamily: 'var(--font-sans)', outline: 'none' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 14, fontWeight: 500, color: '#374151' }}>Senha</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input type={showPw ? 'text' : 'password'} defaultValue="senha1234" style={{ width: '100%', height: 42, padding: '0 40px 0 12px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', background: '#fff', color: '#111', fontSize: 14, fontFamily: 'var(--font-sans)', outline: 'none', boxSizing: 'border-box' }} />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex' }}>
                <i data-lucide={showPw ? 'eye-off' : 'eye'} style={{ width: 16, height: 16 }}></i>
              </button>
            </div>
          </div>
          <Button type="submit" variant="accent" style={{ width: '100%', height: 44 }}>Entrar</Button>
          <div style={{ textAlign: 'center' }}>
            <a style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 500, cursor: 'pointer' }}>Esqueci a senha</a>
          </div>
        </form>
      </div>
    </div>
  );
}
window.KitLogin = KitLogin;
