import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Maps exceptions raised by the preview_draw() Postgres function to HTTP responses.
const DRAW_ERROR_MAP: Record<string, { status: number; message: string }> = {
  forbidden: { status: 403, message: 'Forbidden' },
  no_active_quotas: {
    status: 400,
    message: 'Nenhuma cota disponível para sorteio',
  },
}

// POST - Preview a draw WITHOUT persisting anything (2-step flow).
// Picks a winner via seeded random among active quotas and returns it + the
// seed, so the admin can spin as many times as they want. Nothing is written
// and no quota is contemplated until /commit is called with the returned seed.
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params

    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createClient()

    // NOTE: cast needed because lib/supabase/types.ts is hand-customized and
    // lacks the preview_draw signature.
    const { data, error } = await (supabase.rpc as any)('preview_draw', {
      p_group_id: groupId,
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
