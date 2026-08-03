import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Maps exceptions raised by the preview_draw() Postgres function to HTTP responses.
const DRAW_ERROR_MAP: Record<string, { status: number; message: string }> = {
  forbidden: { status: 403, message: 'Forbidden' },
  no_active_quotas: {
    status: 400,
    message: 'Nenhuma cota disponível para sorteio',
  },
  all_quotas_drawn: {
    status: 409,
    message:
      'Todas as cotas já saíram nesta rodada. Confirme um ganhador ou reinicie o sorteio.',
  },
}

// POST - Preview a draw WITHOUT persisting anything (2-step flow, elimination).
// Body (opcional): { excludedQuotaIds?: string[] } — as cotas que já saíram na
// rodada corrente. O sorteio é POR ELIMINAÇÃO: a bola sorteada não volta ao bolo
// até o fim da rodada. A exclusão é efêmera e vive no cliente — nada é gravado,
// e quem foi eliminado hoje continua `active` para o sorteio do mês seguinte.
// Nada é contemplado até /commit ser chamado.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params

    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      body = null
    }

    const rawExcluded = (body as { excludedQuotaIds?: unknown } | null)
      ?.excludedQuotaIds
    // Aceita ausência, mas rejeita lixo: só uuid em formato string entra na query.
    const excludedQuotaIds = Array.isArray(rawExcluded)
      ? rawExcluded.filter(
          (id): id is string => typeof id === 'string' && id.length > 0
        )
      : []

    const supabase = await createClient()

    // NOTE: cast needed because lib/supabase/types.ts is hand-customized and
    // lacks the preview_draw signature.
    const { data, error } = await (supabase.rpc as any)('preview_draw', {
      p_group_id: groupId,
      p_excluded_quota_ids: excludedQuotaIds,
    })

    if (error) {
      const mapped = DRAW_ERROR_MAP[(error as { message: string }).message]
      if (mapped) {
        return NextResponse.json({ error: mapped.message }, { status: mapped.status })
      }
      console.error('Error previewing draw:', error)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error previewing draw:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
