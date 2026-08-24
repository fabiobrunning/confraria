'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowUpRight,
  Dices,
  Eye,
  EyeOff,
  Handshake,
  Instagram,
  Landmark,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { maskPhone } from '@/lib/utils/phone'
import { registerFirstLogin, trackFailedLogin } from '@/app/actions/auth'


export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showLogin, setShowLogin] = useState(false)

  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')

  const menuCardRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const [companies, setCompanies] = useState<
    { id: string; name: string; instagram: string | null }[]
  >([])

  // Vitrine pública de empresas da Confraria
  useEffect(() => {
    let active = true
    fetch('/api/public/companies')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active) setCompanies(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (active) setCompanies([])
      })
    return () => {
      active = false
    }
  }, [])

  // Fechar menu ao clicar fora
  useEffect(() => {
    if (!isMenuOpen) return
    const handler = (e: MouseEvent) => {
      if (menuCardRef.current && !menuCardRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isMenuOpen])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      const cleanPhone = phone.replace(/\D/g, '')
      const email = `${cleanPhone}@confraria.local`
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        await trackFailedLogin(cleanPhone)
        setLoginError('Telefone ou senha incorretos.')
        return
      }
      registerFirstLogin().catch(() => {})
      router.push('/dashboard')
      router.refresh()
    } catch {
      setLoginError('Erro ao conectar. Tente novamente.')
    } finally {
      setLoginLoading(false)
    }
  }

  return (
    <div className="bg-background">

      {/* ── BOTÃO DE MENU + CARD ── */}
      <div ref={menuCardRef} className="fixed top-0 right-0 z-[9998] p-4 sm:p-5">

        {/* Botão com ícone animado */}
        <button
          onClick={() => setIsMenuOpen((v) => !v)}
          className="relative w-12 h-12 flex items-center justify-center
                     rounded-full border border-white/20 hover:border-primary/50
                     bg-black/30 backdrop-blur-md
                     transition-colors duration-300 touch-manipulation"
          aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={isMenuOpen}
        >
          {/* Linha de cima */}
          <span
            className="absolute w-5 h-px bg-white rounded-full transition-all duration-400"
            style={{
              transform: isMenuOpen
                ? 'translateY(0) rotate(45deg)'
                : 'translateY(-4px) rotate(0deg)',
              transformOrigin: 'center',
              transitionTimingFunction: 'cubic-bezier(0.16,1,0.3,1)',
            }}
          />
          {/* Linha de baixo */}
          <span
            className="absolute w-5 h-px bg-white rounded-full transition-all duration-400"
            style={{
              transform: isMenuOpen
                ? 'translateY(0) rotate(-45deg)'
                : 'translateY(4px) rotate(0deg)',
              transformOrigin: 'center',
              transitionTimingFunction: 'cubic-bezier(0.16,1,0.3,1)',
            }}
          />
        </button>

        {/* Card de menu */}
        <div
          className="absolute top-[68px] right-4 sm:right-5 w-64
                     bg-[#0c0a09]/95 border border-white/10 rounded-2xl
                     shadow-2xl backdrop-blur-xl overflow-hidden
                     transition-all duration-300 origin-top-right"
          style={{
            opacity: isMenuOpen ? 1 : 0,
            transform: isMenuOpen ? 'scale(1) translateY(0)' : 'scale(0.92) translateY(-8px)',
            pointerEvents: isMenuOpen ? 'auto' : 'none',
          }}
        >
          <div className="py-2">
            <button
              onClick={() => { setIsMenuOpen(false); setShowLogin(true) }}
              className="w-full flex items-center justify-between px-5 py-3.5
                         font-brand text-sm text-primary/80 hover:text-primary
                         hover:bg-primary/[0.05] transition-colors duration-200"
            >
              Área de Membro
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </button>
          </div>

          <div className="flex gap-4 px-5 py-3 border-t border-white/[0.06]">
            <a
              href="https://www.instagram.com/confrariapedrabranca/"
              target="_blank" rel="noopener noreferrer"
              className="font-brand text-[10px] uppercase tracking-[0.25em]
                         text-white/25 hover:text-primary/60 transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://wa.me/5548996679017"
              target="_blank" rel="noopener noreferrer"
              className="font-brand text-[10px] uppercase tracking-[0.25em]
                         text-white/25 hover:text-primary/60 transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* ── CARD DE LOGIN ── */}
      {showLogin && (
        <div className="fixed inset-0 z-[9997] flex items-end sm:items-center justify-center sm:justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowLogin(false)} />
          <div className="relative z-10 w-full sm:w-[380px] sm:m-5 animate-fade-up">
            <div className="bg-background border border-white/[0.09] rounded-t-2xl sm:rounded-2xl shadow-2xl">
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/[0.06]">
                <div>
                  <p className="font-brand text-[10px] uppercase tracking-[0.3em] text-primary/60 mb-0.5">Acesso exclusivo</p>
                  <h2 className="font-display text-xl uppercase tracking-tight text-white">Área de Membro</h2>
                </div>
                <button onClick={() => setShowLogin(false)}
                  className="w-8 h-8 flex items-center justify-center text-white/30 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                  aria-label="Fechar">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleLogin} className="px-6 py-6 space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-phone" className="font-brand text-[10px] uppercase tracking-[0.2em] text-white/40">Telefone</label>
                  <input
                    id="login-phone" type="tel" placeholder="(00) 00000-0000"
                    value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))}
                    maxLength={15} disabled={loginLoading}
                    className="w-full h-12 px-4 rounded-lg bg-white/[0.03] border border-white/[0.08]
                               text-white placeholder:text-white/20 font-brand text-sm
                               focus:outline-none focus:border-primary/50 disabled:opacity-50 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="font-brand text-[10px] uppercase tracking-[0.2em] text-white/40">Senha</label>
                  <div className="relative">
                    <input
                      id="login-password" type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      disabled={loginLoading}
                      className="w-full h-12 px-4 pr-12 rounded-lg bg-white/[0.03] border border-white/[0.08]
                                 text-white placeholder:text-white/20 font-brand text-sm
                                 focus:outline-none focus:border-primary/50 disabled:opacity-50 transition-colors"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors" tabIndex={-1}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {loginError && <p className="font-brand text-xs text-red-400/80">{loginError}</p>}
                <button type="submit" disabled={loginLoading || !phone || !password}
                  className="w-full h-12 rounded-lg bg-primary text-black font-display text-sm uppercase tracking-widest
                             hover:bg-primary/90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed
                             transition-all duration-200 flex items-center justify-center gap-2">
                  {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Entrar'}
                </button>
                <div className="text-center pt-1">
                  <Link href="/auth"
                    className="font-brand text-[10px] uppercase tracking-[0.2em] text-white/25 hover:text-primary/60 transition-colors">
                    Esqueci minha senha
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── [1] HERO — vídeo 16:9 sem corte ── */}
      <section className="relative bg-[#0c0a09]" aria-label="Confraria Pedra Branca">
        {/* Container 16:9 no mobile, altura cheia no desktop */}
        <div className="relative w-full aspect-video md:aspect-auto md:h-[92dvh]">
          <video
            autoPlay muted loop playsInline
            preload="metadata"
            poster="/videos/hero-poster.jpg"
            className="absolute inset-0 w-full h-full object-cover object-bottom"
            src="/videos/hero.mp4"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(12,10,9,0.05) 0%, rgba(12,10,9,0.0) 20%, rgba(12,10,9,0.45) 70%, rgba(12,10,9,1) 100%)',
            }}
          />

          {/* Nome sobreposto */}
          <div className="absolute inset-0 flex flex-col items-center justify-center select-none px-4">
            <h1
              className="font-display uppercase leading-[0.87] tracking-tight text-white text-center
                         text-[8vw] sm:text-[6rem] md:text-[7rem] lg:text-[9rem] xl:text-[11rem]
                         animate-hero-in"
              style={{ animationFillMode: 'both', animationDelay: '200ms' }}
            >
              CONFRARIA
            </h1>
            <p
              className="font-display uppercase text-white/55 text-center
                         text-[3.2vw] sm:text-[2.2rem] md:text-[2.6rem] lg:text-[3.4rem] xl:text-[4.2rem]
                         tracking-[0.14em] leading-none mt-2 sm:mt-3
                         animate-hero-in"
              style={{ animationFillMode: 'both', animationDelay: '420ms' }}
            >
              PEDRA BRANCA
            </p>
          </div>

          {/* Scroll indicator — só no desktop */}
          <div
            className="hidden md:block absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 animate-fade-up"
            style={{ animationDelay: '1100ms', animationFillMode: 'forwards' }}
          >
            <div className="w-px h-14 bg-gradient-to-b from-primary/50 to-transparent animate-bounce mx-auto" />
          </div>
        </div>
      </section>

      {/* ── [2] MANIFESTO ── */}
      <section
        className="bg-background px-5 sm:px-8 py-20 sm:py-28 lg:py-36 text-center"
        aria-label="Sobre a Confraria Pedra Branca"
      >
        <div className="mx-auto max-w-4xl">
          {/* Headline gradiente */}
          <h2
            className="font-display uppercase leading-[0.92] tracking-tight
                       text-[2.4rem] sm:text-[3.5rem] md:text-[5rem] lg:text-[6.5rem]
                       bg-gradient-to-b from-white via-white to-[#bda970]/60 bg-clip-text text-transparent
                       mb-10 sm:mb-14 animate-fade-up"
            style={{ animationFillMode: 'both' }}
          >
            PESSOAS COM VISÃO<br />
            GERAM NEGÓCIOS<br />
            COM PROPÓSITO
          </h2>

          {/* Descrição */}
          <div className="space-y-5 max-w-xl mx-auto mb-12 sm:mb-16">
            <p className="font-serif italic text-white/65 leading-relaxed text-xl sm:text-2xl">
              Um grupo de empresários da Grande Florianópolis que compartilham conhecimento, indicam negócios entre si e criam capital colaborativo sem juros.
            </p>
            <div className="pt-2">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setShowLogin(true)}
                  className="inline-flex items-center gap-2.5 font-brand text-xs uppercase tracking-[0.25em]
                             text-primary/70 hover:text-primary border border-primary/20 hover:border-primary/50
                             px-6 py-3.5 rounded-full transition-all duration-300 touch-manipulation"
                >
                  Sou membro
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href="https://wa.me/5548996679017?text=Quero%20conhecer%20a%20Confraria%20Pedra%20Branca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 font-brand text-xs uppercase tracking-[0.25em]
                             text-white/45 hover:text-white border border-white/10 hover:border-white/25
                             px-6 py-3.5 rounded-full transition-all duration-300 touch-manipulation"
                >
                  Quero conhecer
                  <MessageCircle className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Pilares */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 border-t border-white/[0.07] pt-12 sm:pt-16 max-w-4xl mx-auto text-left">
            <div className="text-center">
              <Users className="mx-auto h-7 w-7 text-primary/80 mb-4" />
              <p className="font-display text-2xl uppercase leading-none text-white">
                Indicação
              </p>
              <p className="font-brand text-xs leading-relaxed text-white/35 mt-3">
                Novos participantes chegam por convite de empresários que já fazem parte do grupo.
              </p>
            </div>
            <div className="text-center sm:border-x sm:border-white/[0.07] sm:px-6">
              <Handshake className="mx-auto h-7 w-7 text-primary/80 mb-4" />
              <p className="font-display text-2xl uppercase leading-none text-white">
                Negócios
              </p>
              <p className="font-brand text-xs leading-relaxed text-white/35 mt-3">
                Priorizamos empresas do grupo quando alguém precisa de serviço ou produto.
              </p>
            </div>
            <div className="text-center">
              <ShieldCheck className="mx-auto h-7 w-7 text-primary/80 mb-4" />
              <p className="font-display text-2xl uppercase leading-none text-white">
                Segmentos
              </p>
              <p className="font-brand text-xs leading-relaxed text-white/35 mt-3">
                Evitamos concentrar concorrentes diretos para preservar confiança e colaboração.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0f0d0b] px-5 sm:px-8 py-20 sm:py-24 border-y border-white/[0.05]">
        <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="font-brand text-[10px] uppercase tracking-[0.3em] text-primary/60 mb-4">
              Consórcios entre membros
            </p>
            <h2 className="font-display uppercase text-4xl sm:text-5xl leading-[0.95] text-white mb-5">
              Capital rápido, sem juros, com regras claras.
            </h2>
            <p className="font-brand text-sm sm:text-base leading-relaxed text-white/48 max-w-xl">
              Cada grupo tem quantidade de cotas, valor mensal e prêmio definidos. No mês, uma cota é sorteada entre as cotas ativas e o ganhador recebe o bem ou capital previsto naquele grupo.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-5">
              <Dices className="h-5 w-5 text-primary mb-5" />
              <p className="font-brand text-[10px] uppercase tracking-[0.22em] text-white/30 mb-2">
                Exemplo Jet Ski
              </p>
              <p className="font-display text-3xl text-white uppercase">35 cotas</p>
              <p className="font-brand text-sm text-white/45 mt-2">
                R$ 3.000/mês por cota para prêmio de R$ 105.000 vinculado a fornecedor membro.
              </p>
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/[0.04] p-5">
              <Landmark className="h-5 w-5 text-primary mb-5" />
              <p className="font-brand text-[10px] uppercase tracking-[0.22em] text-white/30 mb-2">
                Grupos em dinheiro
              </p>
              <p className="font-display text-3xl text-white uppercase">R$ 30k a R$ 100k</p>
              <p className="font-brand text-sm text-white/45 mt-2">
                Modelos com cotas mensais diferentes para gerar caixa aos empresários.
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* ── EMPRESAS DA CONFRARIA ── */}
      {companies.length > 0 && (
        <section
          id="empresas"
          className="bg-background border-t border-white/[0.05] px-5 sm:px-8 py-20 sm:py-28"
          aria-label="Empresas da Confraria Pedra Branca"
        >
          <div className="mx-auto max-w-7xl">
            <p className="font-brand text-[10px] sm:text-xs uppercase tracking-[0.3em] text-white/20 mb-8 sm:mb-10">
              Empresas da Confraria Pedra Branca
            </p>
            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-0">
              {companies.map((company, index) => {
                // O handle vem inconsistente do cadastro: uns com "@", outros sem.
                const handle = company.instagram?.trim().replace(/^@+/, '') || null

                return (
                  <div
                    key={company.id}
                    className="animate-fade-up opacity-0 break-inside-avoid"
                    style={{ animationDelay: `${index * 35}ms`, animationFillMode: 'forwards' }}
                  >
                    {handle ? (
                      <a
                        href={`https://instagram.com/${handle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between px-4 py-4 sm:py-3.5
                                   border border-white/[0.06] hover:border-primary/30
                                   hover:bg-primary/[0.03] active:bg-primary/[0.06] transition-colors duration-300"
                      >
                        <span className="font-brand text-sm text-white/50 group-hover:text-primary transition-colors duration-300 truncate pr-2">
                          {company.name.trim()}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-shrink-0" />
                      </a>
                    ) : (
                      <div className="flex items-center px-4 py-4 sm:py-3.5 border border-white/[0.06]">
                        <span className="font-brand text-sm text-white/25 truncate">
                          {company.name.trim()}
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── [4] FOOTER ── */}
      <footer className="bg-black border-t border-white/[0.04] py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <a href="https://www.instagram.com/confrariapedrabranca/" target="_blank" rel="noopener noreferrer"
                className="w-12 h-12 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center
                           hover:bg-primary/20 hover:text-primary active:bg-primary/30 transition-colors text-white/40 touch-manipulation"
                aria-label="Instagram da Confraria">
                <Instagram className="h-[18px] w-[18px]" />
              </a>
              <a href="https://wa.me/5548996679017" target="_blank" rel="noopener noreferrer"
                className="w-12 h-12 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center
                           hover:bg-primary/20 hover:text-primary active:bg-primary/30 transition-colors text-white/40 touch-manipulation"
                aria-label="WhatsApp da Confraria">
                <MessageCircle className="h-[18px] w-[18px]" />
              </a>
            </div>
            <p className="text-white/15 text-xs font-brand uppercase tracking-widest">
              Desenvolvido pela <span className="text-primary/40">Seivi</span>
            </p>
          </div>
        </div>
      </footer>

    </div>
  )
}
