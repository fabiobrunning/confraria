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
   * 2-step server flow — preview: picks a candidate winner WITHOUT persisting.
   * Returns the winning number + seed, or null on error. Can be run repeatedly.
   */
  previewWinner: () => Promise<{
    winningNumber: number
    winningQuotaId: string
    seed: number
  } | null>
  /**
   * 2-step server flow — commit: the ONLY step that persists the draw and
   * contemplates the EXACT previewed quota.
   */
  commitWinner: (
    winningQuotaId: string,
    seed: number
  ) => Promise<{ winningNumber: number; groupClosed?: boolean } | null>
  /** Called after the winner is committed. */
  onRevealed?: (winner: number) => void
  /**
   * Sorteio por eliminação — rodada corrente, compartilhada com a DrawMachine
   * (o dono do estado é o DrawPageClient). Bolas que já saíram não voltam ao
   * bolo até o fim da rodada.
   */
  eliminated?: { quotaId: string; number: number }[]
  /** Tira a bola atual do bolo — o cotista da vez não está presente. */
  onEliminate?: (quotaId: string, quotaNumber: number) => void
  /** Devolve todas as bolas ao bolo e recomeça a rodada. */
  onResetRound?: () => void
  /** Exit presentation (fullscreen) mode. */
  onExit: () => void
}

/**
 * Slim, fullscreen presentation view of the draw (Story 4.3). Meant for
 * projecting on a screen during an event. 2-step flow: "Sortear" spins and
 * reveals a candidate (nothing is persisted — can be repeated); "Confirmar
 * ganhador" contemplates the quota on the server.
 */
export function DrawPresentation({
  groupName,
  quotaOwners = [],
  availableNumbers,
  previewWinner,
  commitWinner,
  onRevealed,
  eliminated = [],
  onEliminate,
  onResetRound,
  onExit,
}: DrawPresentationProps) {
  const [spinning, setSpinning] = useState(false)
  const [committing, setCommitting] = useState(false)
  const [displayNumber, setDisplayNumber] = useState<number | null>(null)
  const [winner, setWinner] = useState<number | null>(null)
  // Previewed candidate not yet committed (2-step flow).
  const [pendingWinner, setPendingWinner] = useState<number | null>(null)
  const [pendingQuotaId, setPendingQuotaId] = useState<string | null>(null)
  const [pendingSeed, setPendingSeed] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const ownerName = (n: number | null): string | null =>
    n == null ? null : quotaOwners.find((q) => q.number === n)?.name ?? null

  const quotaName = (n: number | null): string | null =>
    n == null ? null : quotaOwners.find((q) => q.number === n)?.quotaName ?? null

  // Bolas ainda no bolo desta rodada.
  const eliminatedNumbers = eliminated.map((e) => e.number)
  const remainingNumbers = availableNumbers.filter(
    (n) => !eliminatedNumbers.includes(n)
  )
  // Sortear de novo elimina a bola atual: só faz sentido se sobrar outra.
  const canSpinAgain =
    remainingNumbers.length > (pendingWinner !== null ? 1 : 0)

  // STEP 1 (preview): spin and reveal a candidate. Nothing is persisted.
  const runDraw = useCallback(async () => {
    if (spinning || committing) return
    if (timerRef.current) clearInterval(timerRef.current)
    // Sorteio por eliminação: sortear de novo = o cotista da bola atual não
    // está presente. A bola sai do bolo e não volta nesta rodada (no banco
    // segue `active` — volta a participar no próximo sorteio).
    if (winner !== null) {
      // Já houve ganhador confirmado: sortear agora abre uma RODADA NOVA, então
      // as bolas eliminadas na anterior voltam todas ao bolo.
      onResetRound?.()
    } else if (pendingWinner !== null && pendingQuotaId !== null) {
      onEliminate?.(pendingQuotaId, pendingWinner)
    }
    setWinner(null)
    setPendingWinner(null)
    setPendingQuotaId(null)
    setPendingSeed(null)
    setSpinning(true)

    const res = await previewWinner()
    if (!res) {
      setSpinning(false)
      return
    }
    const serverWinner = res.winningNumber

    // Só as bolas ainda em jogo giram na tela — bola eliminada não reaparece.
    const spinPool =
      remainingNumbers.length > 0 ? remainingNumbers : [serverWinner]
    const pool = spinPool.includes(serverWinner)
      ? spinPool
      : [...spinPool, serverWinner]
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
        // Candidate only — NOT committed.
        setPendingWinner(serverWinner)
        setPendingQuotaId(res.winningQuotaId)
        setPendingSeed(res.seed)
        setSpinning(false)
      }
    }, interval)
  }, [
    spinning,
    committing,
    previewWinner,
    remainingNumbers,
    winner,
    pendingWinner,
    pendingQuotaId,
    onEliminate,
    onResetRound,
  ])

  // STEP 2 (commit): contemplate the candidate on the server.
  const runConfirm = useCallback(async () => {
    if (
      pendingWinner == null ||
      pendingQuotaId == null ||
      pendingSeed == null ||
      committing ||
      spinning
    ) {
      return
    }
    setCommitting(true)
    const res = await commitWinner(pendingQuotaId, pendingSeed)
    if (!res) {
      setCommitting(false)
      return
    }
    const committed = res.winningNumber
    setDisplayNumber(committed)
    setWinner(committed)
    setPendingWinner(null)
    setPendingQuotaId(null)
    setPendingSeed(null)
    setCommitting(false)
    onRevealed?.(committed)
  }, [
    pendingWinner,
    pendingQuotaId,
    pendingSeed,
    committing,
    spinning,
    commitWinner,
    onRevealed,
  ])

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
            {eliminatedNumbers.length > 0
              ? `${remainingNumbers.length} de ${availableNumbers.length} cotas no bolo · ${eliminatedNumbers.length} fora nesta rodada`
              : `${availableNumbers.length} cotas participantes`}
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
                : pendingWinner != null
                ? 'border-primary/20'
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

        {/* Nome do ganhador (confirmado) */}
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

        {/* Candidato (previewed, não contemplado) */}
        {winner == null && pendingWinner != null && !spinning && (
          <div className="text-center animate-fade-up space-y-2">
            <p className="font-brand text-label uppercase tracking-[0.2em] text-primary/50 text-xs">
              Candidato · ainda não contemplado
            </p>
            {quotaName(pendingWinner) && (
              <p className="font-display text-2xl sm:text-3xl uppercase text-primary/80">
                {quotaName(pendingWinner)}
              </p>
            )}
            <p className="font-display text-3xl sm:text-4xl uppercase text-foreground">
              {ownerName(pendingWinner) ?? 'Sem membro'}
            </p>
          </div>
        )}

        {/* Ações */}
        <div className="flex flex-col items-center gap-3">
          {/* Confirmar candidato (2 passos) */}
          {winner == null && pendingWinner != null && (
            <Button
              onClick={runConfirm}
              disabled={spinning || committing}
              className="h-16 px-12 text-lg font-brand uppercase tracking-widest bg-primary text-black hover:bg-primary/90 gap-3"
            >
              {committing ? (
                <>
                  <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Confirmando...
                </>
              ) : (
                <>
                  <Trophy className="w-5 h-5" />
                  Confirmar ganhador
                </>
              )}
            </Button>
          )}

          <Button
            onClick={runDraw}
            disabled={spinning || committing || (winner == null && !canSpinAgain)}
            variant={pendingWinner != null && winner == null ? 'outline' : 'default'}
            className={[
              'h-16 px-12 text-lg font-brand uppercase tracking-widest',
              spinning || committing ? 'opacity-60 cursor-wait' : '',
            ].join(' ')}
          >
            {spinning ? (
              <span className="flex items-center gap-3">
                <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                Sorteando...
              </span>
            ) : winner != null ? (
              'Novo sorteio'
            ) : pendingWinner != null ? (
              'Não está — sortear de novo'
            ) : (
              'Iniciar sorteio'
            )}
          </Button>

          {winner == null && pendingWinner != null && !canSpinAgain && (
            <p className="font-brand text-amber-500/80 text-xs uppercase tracking-widest">
              Última cota no bolo
            </p>
          )}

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
