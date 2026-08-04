'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dices, Trophy, RotateCcw, Sparkles, Loader2 } from 'lucide-react'

interface QuotaOwner {
  number: number
  name: string | null
  /** Nome customizado da cota definido pelo admin (fallback: #N) */
  quotaName?: string | null
}

interface DrawMachineProps {
  availableNumbers: number[]
  quotaOwners?: QuotaOwner[]
  /**
   * Passo 1. previewWinner() escolhe um candidato no servidor SEM gravar nada —
   * o admin pode sortear quantas vezes quiser. Devolve a cota + o seed usado
   * (ou null em caso de erro).
   */
  previewWinner: () => Promise<{
    winningNumber: number
    winningQuotaId: string
    seed: number
  } | null>
  /**
   * Passo 2. commitWinner(quotaId, seed) é o ÚNICO passo que grava o sorteio e
   * contempla EXATAMENTE a cota mostrada no preview. Devolve o número
   * contemplado (ou null em caso de erro).
   */
  commitWinner: (
    winningQuotaId: string,
    seed: number
  ) => Promise<{ winningNumber: number; groupClosed?: boolean } | null>
  /** Chamado depois que o ganhador é contemplado e revelado. */
  onRevealed?: (winner: number) => void
  /**
   * Sorteio por eliminação: cotas que já saíram nesta rodada e não voltam ao
   * bolo. A rodada é dona do DrawPageClient, para ser compartilhada com o modo
   * apresentação.
   */
  eliminated?: { quotaId: string; number: number }[]
  /** Tira a bola atual do bolo — usado quando o admin sorteia de novo. */
  onEliminate?: (quotaId: string, quotaNumber: number) => void
  /** Devolve todas as bolas ao bolo e recomeça a rodada. */
  onResetRound?: () => void
  disabled?: boolean
}

export function DrawMachine({
  availableNumbers,
  quotaOwners = [],
  previewWinner,
  commitWinner,
  onRevealed,
  eliminated = [],
  onEliminate,
  onResetRound,
  disabled = false,
}: DrawMachineProps) {
  // Helper function to get owner name by quota number
  const getOwnerName = (number: number): string | null => {
    const owner = quotaOwners.find((q) => q.number === number)
    return owner?.name ?? null
  }
  // Nome customizado da cota (null quando não definido pelo admin)
  const getQuotaName = (number: number): string | null => {
    const owner = quotaOwners.find((q) => q.number === number)
    return owner?.quotaName ?? null
  }
  const [isSpinning, setIsSpinning] = useState(false)
  const [currentNumber, setCurrentNumber] = useState<number | null>(null)
  const [winner, setWinner] = useState<number | null>(null)
  const [showCelebration, setShowCelebration] = useState(false)
  // Candidato do preview ainda não confirmado. A contemplação só acontece no
  // confirm (runCommit) — o admin pode sortear de novo à vontade.
  const [pendingWinner, setPendingWinner] = useState<number | null>(null)
  const [pendingQuotaId, setPendingQuotaId] = useState<string | null>(null)
  const [pendingSeed, setPendingSeed] = useState<number | null>(null)
  const [committing, setCommitting] = useState(false)
  const animationRef = useRef<NodeJS.Timeout | null>(null)

  // Bolas já eliminadas nesta rodada.
  const eliminatedNumbers = eliminated.map((e) => e.number)

  const remainingNumbers = availableNumbers.filter(
    (n) => !eliminatedNumbers.includes(n)
  )

  // Sequência mostrada em tela: as bolas eliminadas, com o ganhador anexado no
  // fim depois do commit (só para leitura — a sequência não é gravada no banco,
  // por decisão do operador).
  const roundNumbers =
    winner !== null ? [...eliminatedNumbers, winner] : eliminatedNumbers

  // Sortear de novo elimina a bola atual. Só faz sentido se sobrar pelo menos
  // uma outra para sair — senão o servidor responderia all_quotas_drawn.
  const canSpinAgain = remainingNumbers.length > (pendingWinner !== null ? 1 : 0)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current)
      }
    }
  }, [])

  // PASSO 1 (preview): o servidor escolhe um candidato SEM gravar nada. A
  // animação o revela como candidato; o admin pode repetir quantas vezes quiser.
  // Nada é contemplado aqui.
  const runPreview = useCallback(async () => {
    if (isSpinning || committing || winner) return
    // Defensive: kill any lingering animation so two spins can never overlap.
    if (animationRef.current) {
      clearInterval(animationRef.current)
      animationRef.current = null
    }
    // Sorteio por eliminação: sortear de novo significa que o cotista da bola
    // atual não está presente. A bola sai do bolo e não volta nesta rodada.
    // (No banco ela segue `active` — volta a participar no próximo sorteio.)
    if (pendingWinner !== null && pendingQuotaId !== null) {
      onEliminate?.(pendingQuotaId, pendingWinner)
    }
    setShowCelebration(false)
    setPendingWinner(null)
    setPendingQuotaId(null)
    setPendingSeed(null)
    setIsSpinning(true)

    let res:
      | { winningNumber: number; winningQuotaId: string; seed: number }
      | null = null
    try {
      res = await previewWinner()
    } catch {
      res = null
    }

    // On error the caller shows a toast; just stop spinning.
    if (!res) {
      setIsSpinning(false)
      return
    }

    const finalWinner = res.winningNumber
    const finalQuotaId = res.winningQuotaId
    const seed = res.seed
    // Bolas que rodam na animação: só as que ainda estão em jogo. Bola já
    // eliminada não deve reaparecer girando — confunde quem está assistindo.
    const spinPool = remainingNumbers.length > 0 ? remainingNumbers : [finalWinner]
    const pool = spinPool.includes(finalWinner)
      ? spinPool
      : [...spinPool, finalWinner]

    let contador = 0
    const totalAnimacoes = 40

    const intervaloAnimacao = setInterval(() => {
      contador++

      if (contador >= totalAnimacoes) {
        // Land on the winner and expose it as a candidate in one shot. No nested
        // timeouts (they proved fragile in dev) — state is set synchronously here.
        clearInterval(intervaloAnimacao)
        animationRef.current = null
        setCurrentNumber(finalWinner)
        setPendingWinner(finalWinner)
        setPendingQuotaId(finalQuotaId)
        setPendingSeed(seed)
        setIsSpinning(false)
      } else {
        setCurrentNumber(pool[Math.floor(Math.random() * pool.length)])
      }
    }, 60)

    animationRef.current = intervaloAnimacao as any
  }, [
    isSpinning,
    committing,
    winner,
    previewWinner,
    remainingNumbers,
    pendingWinner,
    pendingQuotaId,
    onEliminate,
  ])

  // 2-step server flow — STEP 2 (commit): the ONLY step that persists the draw
  // and contemplates the quota. The server re-derives the winner from the seed.
  const runCommit = useCallback(async () => {
    if (
      pendingWinner === null ||
      pendingQuotaId === null ||
      pendingSeed === null ||
      committing ||
      isSpinning
    ) {
      return
    }
    setCommitting(true)

    let res: { winningNumber: number; groupClosed?: boolean } | null = null
    try {
      res = await commitWinner(pendingQuotaId, pendingSeed)
    } catch {
      res = null
    }

    if (!res) {
      setCommitting(false)
      return
    }

    const committed = res.winningNumber
    setCurrentNumber(committed)
    // NÃO sobrescreve a sequência da rodada: ela é derivada de `eliminated` +
    // o ganhador (ver roundNumbers). Zerar aqui apagava da tela as bolas que
    // já tinham saído.
    setWinner(committed)
    setPendingWinner(null)
    setPendingQuotaId(null)
    setPendingSeed(null)
    setCommitting(false)
    setShowCelebration(true)
    setTimeout(() => setShowCelebration(false), 3000)
    onRevealed?.(committed)
  }, [
    pendingWinner,
    pendingQuotaId,
    pendingSeed,
    committing,
    isSpinning,
    commitWinner,
    onRevealed,
  ])

  const reset = useCallback(() => {
    // Clear any ongoing animation
    if (animationRef.current) {
      clearInterval(animationRef.current)
    }
    setCurrentNumber(null)
    setWinner(null)
    setShowCelebration(false)
    setIsSpinning(false)
    setPendingWinner(null)
    setPendingQuotaId(null)
    setPendingSeed(null)
    setCommitting(false)
    // Devolve as bolas eliminadas ao bolo — nova rodada começa completa.
    onResetRound?.()
  }, [onResetRound])

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden">
      <CardHeader className="text-center border-b border-white/[0.06]">
        <CardTitle className="flex items-center justify-center gap-2 text-2xl">
          <Dices className="h-6 w-6 text-primary" />
          Máquina de Sorteio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        {/* Current Number Display */}
        <div className="flex justify-center items-center py-8 gap-6">
          {/* Ball container */}
          <div className="relative">
            {/* Glow effect background */}
            <motion.div
              className={`absolute inset-0 rounded-full blur-xl ${
                isSpinning ? 'bg-primary/40' : winner ? 'bg-primary/30' : 'bg-primary/[0.06]'
              }`}
              animate={{
                scale: isSpinning ? [1, 1.2, 1] : 1,
                opacity: isSpinning ? [0.5, 0.8, 0.5] : winner ? 0.6 : 0.3,
              }}
              transition={{
                duration: 0.5,
                repeat: isSpinning ? Infinity : 0,
              }}
            />

            {/* Main number display */}
            <motion.div
              className={`
                relative w-36 h-36 rounded-full flex items-center justify-center
                font-display text-6xl border-4 shadow-2xl
                ${
                  winner
                    ? 'bg-primary/[0.08] border-primary text-primary animate-gold-pulse'
                    : isSpinning
                    ? 'bg-white/[0.04] border-primary/50 text-white'
                    : 'bg-glass border-white/[0.12] text-foreground'
                }
              `}
              animate={{
                scale: isSpinning ? [1, 1.05, 1] : winner ? [1, 1.1, 1] : 1,
                rotate: isSpinning ? [0, 5, -5, 0] : 0,
              }}
              transition={{
                duration: isSpinning ? 0.15 : 0.3,
                repeat: isSpinning ? Infinity : 0,
              }}
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentNumber ?? 'empty'}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.1 }}
                >
                  {currentNumber ?? '?'}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Owner name display */}
          <AnimatePresence mode="wait">
            {currentNumber && (
              <motion.div
                key={currentNumber}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className={`
                  min-w-[120px] max-w-[200px] px-4 py-3 rounded-lg border shadow-lg
                  ${
                    winner
                      ? 'bg-primary/[0.06] border-primary/30'
                      : 'bg-glass border-white/[0.08]'
                  }
                `}
              >
                {getQuotaName(currentNumber) && (
                  <p className={`font-brand text-sm truncate ${winner ? 'text-primary/80' : 'text-muted-foreground'}`}>
                    {getQuotaName(currentNumber)}
                  </p>
                )}
                <p className={`font-brand text-lg truncate ${winner ? 'text-primary' : 'text-foreground'}`}>
                  {getOwnerName(currentNumber) ?? 'Sem membro'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Celebration overlay */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg z-10"
            >
              <div className="text-center space-y-4 p-8">
                <motion.div
                  animate={{
                    rotate: [0, -10, 10, -10, 10, 0],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ duration: 0.5, repeat: 3 }}
                >
                  <Trophy className="h-20 w-20 text-primary mx-auto" />
                </motion.div>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-2"
                >
                  <p className="font-brand text-label uppercase tracking-widest text-primary">GANHADOR</p>
                  <p className="font-display text-4xl uppercase text-primary">
                    Cota #{winner}
                  </p>
                  {winner && getQuotaName(winner) && (
                    <p className="font-display text-2xl uppercase text-primary/80">
                      {getQuotaName(winner)}
                    </p>
                  )}
                  <p className="font-serif text-3xl italic text-white/80 mt-2">
                    {winner ? getOwnerName(winner) ?? 'Sem membro' : ''}
                  </p>
                </motion.div>
                {/* Sparkles animation */}
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{
                      x: Math.cos((i * 30 * Math.PI) / 180) * 150,
                      y: Math.sin((i * 30 * Math.PI) / 180) * 150,
                      opacity: 0,
                    }}
                    transition={{ duration: 1, delay: 0.2, repeat: 2 }}
                    style={{ left: '50%', top: '50%' }}
                  >
                    <Sparkles className="h-6 w-6 text-primary" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Winner announcement (persistent) */}
        <AnimatePresence>
          {winner && !showCelebration && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center p-6 bg-primary/[0.06] border border-primary/30 rounded-xl animate-winner-reveal"
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <Trophy className="h-5 w-5 text-primary" />
                <p className="font-brand text-label uppercase tracking-widest text-primary">
                  Ganhador
                </p>
              </div>
              <p className="font-display text-3xl uppercase text-white mb-1">
                Cota #{winner}
              </p>
              {getQuotaName(winner) && (
                <p className="font-display text-xl uppercase text-primary/80 mb-1">
                  {getQuotaName(winner)}
                </p>
              )}
              <p className="font-serif text-xl italic text-white/70">
                {getOwnerName(winner) ?? 'Sem membro'}
              </p>
              <p className="font-brand text-xs text-muted-foreground mt-3 uppercase tracking-wide">
                Sorteio salvo com sucesso
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Candidato do preview: revelado mas ainda NÃO contemplado */}
        <AnimatePresence>
          {pendingWinner !== null && !winner && !isSpinning && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center p-6 bg-glass border border-primary/20 rounded-xl"
            >
              <p className="font-brand text-label uppercase tracking-widest text-primary/70 mb-2">
                Candidato
              </p>
              <p className="font-display text-3xl uppercase text-white mb-1">
                Cota #{pendingWinner}
              </p>
              {getQuotaName(pendingWinner) && (
                <p className="font-display text-xl uppercase text-primary/80 mb-1">
                  {getQuotaName(pendingWinner)}
                </p>
              )}
              <p className="font-serif text-xl italic text-white/70">
                {getOwnerName(pendingWinner) ?? 'Sem membro'}
              </p>
              <p className="font-brand text-xs text-muted-foreground mt-3 uppercase tracking-wide">
                Ainda não contemplado — sorteie de novo ou confirme
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drawn Numbers History */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              Bolas desta rodada:
            </p>
            <Badge variant="outline" className="text-xs">
              {roundNumbers.length} sorteado(s)
            </Badge>
          </div>
          <div className="flex flex-wrap gap-3 min-h-[60px] p-3 bg-glass border border-white/[0.06] rounded-lg">
            <AnimatePresence>
              {roundNumbers.map((num, idx) => {
                const ownerName = getOwnerName(num)
                return (
                  <motion.div
                    key={`${num}-${idx}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="flex flex-col items-center gap-1"
                  >
                    <Badge
                      variant={num === winner ? 'default' : 'secondary'}
                      className={`text-lg px-3 py-1 font-display ${
                        num === winner
                          ? 'bg-primary text-black border-primary'
                          : 'border-white/[0.12]'
                      }`}
                    >
                      {num}
                      {num !== winner && (
                        <span className="ml-1 text-xs opacity-70">(fora)</span>
                      )}
                    </Badge>
                    <span className="text-xs text-muted-foreground text-center max-w-[80px] truncate font-brand" title={ownerName ?? 'Sem membro'}>
                      {ownerName ?? 'Sem membro'}
                    </span>
                  </motion.div>
                )
              })}
            </AnimatePresence>
            {roundNumbers.length === 0 && (
              <p className="font-brand text-sm text-muted-foreground italic">
                Nenhum número sorteado ainda
              </p>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={runPreview}
            disabled={
              disabled || isSpinning || committing || !!winner || !canSpinAgain
            }
            size="lg"
            className="flex-1 text-lg h-14"
          >
            {isSpinning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Dices className="mr-2 h-5 w-5" />
                </motion.div>
                Sorteando...
              </>
            ) : (
              <>
                <Dices className="mr-2 h-5 w-5" />
                {pendingWinner !== null
                  ? 'NÃO ESTÁ — SORTEAR DE NOVO'
                  : 'SORTEAR'}
              </>
            )}
          </Button>

          {/* Passo 2: confirma o candidato revelado no preview */}
          {pendingWinner !== null && !winner && (
            <Button
              onClick={runCommit}
              disabled={disabled || isSpinning || committing}
              size="lg"
              className="flex-1 text-lg h-14 bg-primary text-black hover:bg-primary/90"
            >
              {committing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Confirmando...
                </>
              ) : (
                <>
                  <Trophy className="mr-2 h-5 w-5" />
                  CONFIRMAR GANHADOR
                </>
              )}
            </Button>
          )}

          {/* Reinicia a rodada devolvendo as bolas eliminadas ao bolo. */}
          {eliminatedNumbers.length > 0 && !winner && (
            <Button
              onClick={reset}
              disabled={disabled || isSpinning || committing}
              variant="outline"
              size="lg"
              className="text-lg h-14"
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              REINICIAR RODADA
            </Button>
          )}

          {winner && (
            <Button
              onClick={reset}
              variant="outline"
              size="lg"
              className="flex-1 text-lg h-14"
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              Novo Sorteio
            </Button>
          )}
        </div>

        {/* Progress Info */}
        <div className="text-center text-sm text-muted-foreground space-y-1">
          <p>
            Cotas ainda no bolo: {remainingNumbers.length}
            {eliminatedNumbers.length > 0 &&
              ` de ${availableNumbers.length} (${eliminatedNumbers.length} fora nesta rodada)`}
          </p>
          {pendingWinner !== null && !winner && (
            <p className="font-brand text-primary/70 text-xs uppercase tracking-wide">
              Cotista presente? Confirme. Ausente? Sorteie de novo — esta bola sai do bolo
            </p>
          )}
          {!canSpinAgain && !winner && pendingWinner !== null && (
            <p className="font-brand text-amber-500/80 text-xs uppercase tracking-wide">
              Última cota no bolo — só resta confirmar ou reiniciar a rodada
            </p>
          )}
          {eliminatedNumbers.length > 0 && !winner && (
            <p className="font-brand text-muted-foreground text-xs">
              Cotas fora saem só desta rodada — voltam a participar no próximo sorteio
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
