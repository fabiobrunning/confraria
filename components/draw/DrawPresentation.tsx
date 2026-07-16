'use client'

import { useCallback, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trophy, Copy, Check, X } from 'lucide-react'

interface QuotaOwner {
  number: number
  name: string | null
  /** Nome customizado da cota definido pelo admin (fallback: #N) */
  quotaName?: string | null
}

interface DrawPresentationProps {
  groupName: string
  quotaOwners?: QuotaOwner[]
  availableNumbers: number[]
  /**
   * Server-side flow (Story 4.2 / C2): decides + persists the winner on the
   * server. Returns the winning quota number, or null on error.
   */
  resolveWinner: () => Promise<number | null>
  /** Called after the reveal animation completes. */
  onRevealed?: (winner: number) => void
  /** Exit presentation (fullscreen) mode. */
  onExit: () => void
}

/**
 * Slim, fullscreen presentation view of the draw (Story 4.3). Meant for
 * projecting on a screen during an event. The winner is decided on the server
 * (resolveWinner); this component only animates the reveal.
 */
export function DrawPresentation({
  groupName,
  quotaOwners = [],
  availableNumbers,
  resolveWinner,
  onRevealed,
  onExit,
}: DrawPresentationProps) {
  const [spinning, setSpinning] = useState(false)
  const [displayNumber, setDisplayNumber] = useState<number | null>(null)
  const [winner, setWinner] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const ownerName = (n: number | null): string | null =>
    n == null ? null : quotaOwners.find((q) => q.number === n)?.name ?? null

  const quotaName = (n: number | null): string | null =>
    n == null ? null : quotaOwners.find((q) => q.number === n)?.quotaName ?? null

  const runDraw = useCallback(async () => {
    if (spinning) return
    setWinner(null)
    setSpinning(true)

    const serverWinner = await resolveWinner()
    if (serverWinner === null || serverWinner === undefined) {
      setSpinning(false)
      return
    }

    const pool =
      availableNumbers.length > 0 ? availableNumbers : [serverWinner]
    const duration = 3600
    const interval = 80
    let elapsed = 0

    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      elapsed += interval
      setDisplayNumber(pool[Math.floor(Math.random() * pool.length)])
      if (elapsed >= duration) {
        if (timerRef.current) clearInterval(timerRef.current)
        setDisplayNumber(serverWinner)
        setWinner(serverWinner)
        setSpinning(false)
        onRevealed?.(serverWinner)
      }
    }, interval)
  }, [spinning, resolveWinner, availableNumbers, onRevealed])

  const copyWinnerMessage = useCallback(async () => {
    if (winner == null) return
    const name = ownerName(winner) ?? 'Sem membro'
    const qName = quotaName(winner)
    const msg = `🏆 SORTEIO CONFRARIA PEDRA BRANCA\n\nGrupo: ${groupName}\nCota sorteada: #${winner}${qName ? ` (${qName})` : ''}\nGanhador: ${name}\n\nParabéns! 🎉`
    await navigator.clipboard.writeText(msg)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }, [winner, groupName, quotaOwners])

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col select-none overflow-hidden">
      {/* Header slim */}
      <header className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-white/[0.06]">
        <div>
          <p className="font-brand text-label uppercase tracking-[0.2em] text-primary text-sm">
            {groupName}
          </p>
          <p className="text-muted-foreground text-xs mt-0.5">
            {availableNumbers.length} cotas participantes
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onExit}
          aria-label="Sair da apresentação"
        >
          <X className="h-5 w-5" />
        </Button>
      </header>

      {/* Palco */}
      <div className="flex-1 flex flex-col items-center justify-center gap-10 sm:gap-14 px-6">
        {/* Display principal */}
        <div className="relative">
          <div
            className={[
              'w-56 h-56 sm:w-80 sm:h-80 rounded-3xl flex items-center justify-center',
              'bg-card border border-white/[0.08]',
              spinning ? 'animate-gold-pulse' : '',
              winner != null
                ? 'border-primary/40 shadow-[0_0_60px_hsl(44_37%_59%/0.2)]'
                : '',
            ].join(' ')}
          >
            {displayNumber !== null ? (
              <span
                className={[
                  'font-display font-bold leading-none tabular-nums',
                  displayNumber >= 100
                    ? 'text-6xl sm:text-7xl'
                    : 'text-7xl sm:text-8xl',
                  winner != null
                    ? 'text-primary animate-winner-reveal'
                    : 'text-foreground',
                ].join(' ')}
              >
                {String(displayNumber).padStart(2, '0')}
              </span>
            ) : (
              <span className="font-display text-7xl sm:text-8xl text-white/10 font-bold">
                —
              </span>
            )}
          </div>

          {winner != null && (
            <div className="absolute -top-4 -right-4 w-10 h-10 bg-primary rounded-full flex items-center justify-center animate-bounce">
              <Trophy className="w-5 h-5 text-black" />
            </div>
          )}
        </div>

        {/* Nome do ganhador */}
        {winner != null && (
          <div className="text-center animate-fade-up space-y-2">
            <p className="font-brand text-label uppercase tracking-[0.2em] text-primary/60 text-xs">
              Cota premiada
            </p>
            {quotaName(winner) && (
              <p className="font-display text-2xl sm:text-3xl uppercase text-primary">
                {quotaName(winner)}
              </p>
            )}
            <p className="font-display text-3xl sm:text-4xl uppercase text-foreground">
              {ownerName(winner) ?? 'Sem membro'}
            </p>
          </div>
        )}

        {/* Ações */}
        <div className="flex flex-col items-center gap-3">
          <Button
            onClick={runDraw}
            disabled={spinning}
            className={[
              'h-16 px-12 text-lg font-brand uppercase tracking-widest',
              spinning ? 'opacity-60 cursor-wait' : '',
            ].join(' ')}
          >
            {spinning ? (
              <span className="flex items-center gap-3">
                <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Sorteando...
              </span>
            ) : winner != null ? (
              'Sortear novamente'
            ) : (
              'Iniciar sorteio'
            )}
          </Button>

          {winner != null && (
            <Button variant="outline" onClick={copyWinnerMessage} className="gap-2">
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-500" /> Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copiar mensagem WhatsApp
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
