'use client'

import { useRef, useState } from 'react'

import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DrawMachine } from '@/components/draw/DrawMachine'
// Fullscreen presentation mode is opened on demand and never server-rendered,
// so it is kept out of the initial bundle of the draw route.
const DrawPresentation = dynamic(
  () => import('@/components/draw/DrawPresentation').then((m) => m.DrawPresentation),
  { ssr: false }
)
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { ArrowLeft, AlertTriangle, Users, Dices, Maximize2 } from 'lucide-react'

interface Quota {
  id: string
  quota_number: number
  name: string | null
  status: string
  member: {
    id: string
    full_name: string
  } | null
}

interface Group {
  id: string
  name: string
  description: string | null
  asset_value: number
  total_quotas: number
  monthly_value: number
  is_active: boolean
}

interface Draw {
  id: string
  group_id: string
  winning_number: number
  drawn_numbers: number[]
  winner_position: number
  draw_date: string
}

interface DrawPageClientProps {
  group: Group
  quotas: Quota[]
  existingDraw: Draw | null
}

export default function DrawPageClient({
  group,
  quotas,
  existingDraw,
}: DrawPageClientProps) {
  const [saving, setSaving] = useState(false)
  const [presenting, setPresenting] = useState(false)
  const [savedDraw, setSavedDraw] = useState<Draw | null>(existingDraw)
  // Rodada corrente do sorteio por eliminação: cotas que já saíram e não voltam
  // ao bolo até o fim da rodada. Vive AQUI (e não dentro de cada componente)
  // para que a máquina normal e o modo apresentação compartilhem a mesma
  // rodada — o admin pode alternar entre os dois sem perder as bolas já
  // sorteadas. É estado efêmero de tela: nada disso é gravado, e uma cota
  // eliminada hoje continua `active` e volta a participar no próximo sorteio.
  const [eliminated, setEliminated] = useState<
    { quotaId: string; number: number }[]
  >([])
  // Espelho síncrono de `eliminated`. Os componentes chamam onEliminate() e
  // previewWinner() no mesmo tick — o state ainda não re-renderizou nesse
  // instante, então ler o state aqui mandaria a lista desatualizada para o
  // servidor e a bola recém-eliminada continuaria no bolo. A ref é a fonte de
  // verdade na hora de montar a requisição.
  const eliminatedRef = useRef<{ quotaId: string; number: number }[]>([])
  // Result of the last server draw, stashed so onRevealed can read groupClosed.
  const lastResultRef = useRef<{
    draw?: Draw
    winningNumber?: number
    groupClosed?: boolean
  } | null>(null)
  const router = useRouter()
  const { toast } = useToast()

  // Pool do sorteio: apenas cotas ativas. `quotas` traz TODAS (inclusive
  // contempladas) para que o nome do vencedor resolva após o router.refresh().
  const activeQuotas = quotas.filter((q) => q.status === 'active')
  const availableNumbers = activeQuotas.map((q) => q.quota_number)
  const quotaOwners = quotas.map((q) => ({
    number: q.quota_number,
    name: q.member?.full_name ?? null,
    quotaName: q.name ?? null,
  }))

  // Nome customizado da cota (fallback: null → UI mostra apenas #N)
  const quotaNameByNumber = (n: number): string | null =>
    quotas.find((q) => q.quota_number === n)?.name ?? null

  // Sorteio por eliminação, passo 1. previewWinner() não grava nada: escolhe um
  // candidato no servidor entre as cotas ativas MENOS as já eliminadas nesta
  // rodada. O admin pode sortear de novo à vontade — a cada nova bola, a
  // anterior sai do bolo (ver eliminateCandidate). Só commitWinner() persiste.
  const previewWinner = async (): Promise<{
    winningNumber: number
    winningQuotaId: string
    seed: number
  } | null> => {
    try {
      const response = await fetch(`/api/draws/${group.id}/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          excludedQuotaIds: eliminatedRef.current.map((e) => e.quotaId),
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao sortear')
      }
      return {
        winningNumber: data.winningNumber as number,
        winningQuotaId: data.winningQuotaId as string,
        seed: data.seed as number,
      }
    } catch (error) {
      console.error('Error previewing draw:', error)
      toast({
        title: 'Erro ao sortear',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
        variant: 'destructive',
      })
      return null
    }
  }

  // Tira a bola atual do bolo da rodada. Chamado quando o admin sorteia de novo
  // sem confirmar — na prática, quando o cotista da vez não está presente.
  const eliminateCandidate = (quotaId: string, quotaNumber: number) => {
    if (eliminatedRef.current.some((e) => e.quotaId === quotaId)) return
    eliminatedRef.current = [
      ...eliminatedRef.current,
      { quotaId, number: quotaNumber },
    ]
    setEliminated(eliminatedRef.current)
  }

  // Devolve todas as bolas ao bolo e recomeça a rodada do zero.
  const resetRound = () => {
    eliminatedRef.current = []
    setEliminated([])
  }

  const commitWinner = async (
    winningQuotaId: string,
    seed: number
  ): Promise<{ winningNumber: number; groupClosed?: boolean } | null> => {
    setSaving(true)
    try {
      const response = await fetch(`/api/draws/${group.id}/commit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winningQuotaId, seed }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao confirmar ganhador')
      }
      setSavedDraw(data.draw)
      lastResultRef.current = data
      return {
        winningNumber: data.winningNumber as number,
        groupClosed: data.groupClosed as boolean,
      }
    } catch (error) {
      console.error('Error committing draw:', error)
      toast({
        title: 'Erro ao confirmar ganhador',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
        variant: 'destructive',
      })
      return null
    } finally {
      setSaving(false)
    }
  }

  const handleRevealed = (winningNumber: number) => {
    const data = lastResultRef.current
    const customName = quotaNameByNumber(winningNumber)
    toast({
      title: 'Sorteio realizado com sucesso!',
      description: `Cota #${winningNumber}${
        customName ? ` (${customName})` : ''
      } foi contemplada.${data?.groupClosed ? ' O grupo foi encerrado.' : ''}`,
    })
    // Refresh server data (remaining active quotas, contemplated status).
    router.refresh()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      {/* Presentation (slim, fullscreen) mode — Story 4.3 */}
      {presenting && (
        <DrawPresentation
          groupName={group.name}
          quotaOwners={quotaOwners}
          availableNumbers={availableNumbers}
          previewWinner={previewWinner}
          commitWinner={commitWinner}
          eliminated={eliminated}
          onEliminate={eliminateCandidate}
          onResetRound={resetRound}
          onRevealed={handleRevealed}
          onExit={() => setPresenting(false)}
        />
      )}

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/groups/${group.id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Dices className="h-7 w-7 text-accent" />
            Sorteio
          </h1>
          <p className="text-muted-foreground">{group.name}</p>
        </div>
        {availableNumbers.length > 0 && (
          <Button
            variant="outline"
            onClick={() => setPresenting(true)}
            className="gap-2"
          >
            <Maximize2 className="h-4 w-4" />
            Modo Apresentação
          </Button>
        )}
      </div>

      {/* Group Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">Valor do Bem</p>
              <p className="font-semibold">{formatCurrency(group.asset_value)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Valor Mensal</p>
              <p className="font-semibold">
                {formatCurrency(group.monthly_value)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total de Cotas</p>
              <p className="font-semibold">{group.total_quotas}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Disponiveis</p>
              <p className="font-semibold text-green-600 dark:text-green-400">
                {availableNumbers.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Previous Draw Warning */}
      {existingDraw && !savedDraw?.id?.startsWith('new') && (
        <Card className="border-amber-500/50 bg-amber-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-amber-800 flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5" />
              Sorteio Anterior Registrado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Cota Ganhadora</p>
                <p className="font-bold text-lg">
                  #{existingDraw.winning_number}
                  {quotaNameByNumber(existingDraw.winning_number) && (
                    <span className="font-medium text-base">
                      {' '}· {quotaNameByNumber(existingDraw.winning_number)}
                    </span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Data</p>
                <p className="font-medium">
                  {new Date(existingDraw.draw_date).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
            <p className="text-sm text-amber-700 mt-3">
              Um novo sorteio substituira o registro anterior.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Draw Machine */}
      {availableNumbers.length > 0 ? (
        <DrawMachine
          availableNumbers={availableNumbers}
          quotaOwners={quotaOwners}
          previewWinner={previewWinner}
          commitWinner={commitWinner}
          eliminated={eliminated}
          onEliminate={eliminateCandidate}
          onResetRound={resetRound}
          onRevealed={handleRevealed}
          disabled={saving}
        />
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <Dices className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-medium">
                  Nenhuma cota disponivel para sorteio
                </p>
                <p className="text-muted-foreground">
                  Todas as cotas deste grupo ja foram contempladas.
                </p>
              </div>
              <Link href={`/groups/${group.id}`}>
                <Button variant="outline">Voltar para o Grupo</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Participating Quotas */}
      {activeQuotas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              Cotas Participantes ({activeQuotas.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {activeQuotas.map((quota) => (
                <div
                  key={quota.id}
                  className="p-3 border rounded-lg flex justify-between items-center hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Badge variant="outline" className="font-bold">
                      #{quota.quota_number}
                    </Badge>
                    {quota.name && (
                      <span className="text-sm font-medium truncate max-w-[110px]" title={quota.name}>
                        {quota.name}
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground truncate max-w-[150px]">
                    {quota.member?.full_name ?? 'Sem membro'}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
