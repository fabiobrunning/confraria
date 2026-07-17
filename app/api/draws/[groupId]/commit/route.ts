import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Maps exceptions raised by the commit_draw() Postgres function to HTTP responses.
const DRAW_ERROR_MAP: Record<string, { status: number; message: string }> = {
  forbidden: { status: 403, message: 'Forbidden' },
  no_active_quotas: {
    status: 400,
    message: 'Nenhuma cota disponível para sorteio',
  },
  invalid_quota: {
    status: 409,
    message: 'A cota sorteada não está mais disponível. Refaça o sorteio.',
  },
}

// POST - Commit a previously previewed draw (2-step flow).
// Body: { winningQuotaId: string, seed: number } — from /preview. The server
// persists exactly the previewed quota (validated active + in group), the seed
// is stored for audit. This is the ONLY step that mutates state: it contemplates
// the quota and closes the group when exhausted.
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

    const seed = (body as { seed?: unknown } | null)?.seed
    const winningQuotaId = (body as { winningQuotaId?: unknown } | null)?.winningQuotaId
    if (typeof seed !== 'number' || !Number.isFinite(seed)) {
      return NextResponse.json(
        { error: 'Seed inválido — refaça o sorteio antes de confirmar.' },
        { status: 400 }
      )
    }
    if (typeof winningQuotaId !== 'string' || winningQuotaId.length === 0) {
      return NextResponse.json(
        { error: 'Cota inválida — refaça o sorteio antes de confirmar.' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // NOTE: cast needed because lib/supabase/types.ts is hand-customized and
    // lacks the commit_draw signature.
    const { data, error } = await (supabase.rpc as any)('commit_draw', {
      p_group_id: groupId,
      p_winning_quota_id: winningQuotaId,
      p_seed: seed,
    })

    if (error) {
      const mapped = DRAW_ERROR_MAP[(error as { message: string }).message]
      if (mapped) {
        return NextResponse.json({ error: mapped.message }, { status: mapped.status })
      }
      console.error('Error committing draw:', error)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error committing draw:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
