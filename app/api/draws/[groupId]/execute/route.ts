import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Maps exception messages raised by the execute_draw() Postgres function
// (see migration 20260706130000_execute_draw_serverside.sql) to HTTP responses.
const DRAW_ERROR_MAP: Record<string, { status: number; message: string }> = {
  forbidden: { status: 403, message: 'Forbidden' },
  no_active_quotas: {
    status: 400,
    message: 'Nenhuma cota disponível para sorteio',
  },
}

// POST - Execute a server-side auditable draw atomically via the execute_draw() RPC.
// The winner is decided on the server (Story 4.2 / C2); the client only reveals it.
// No request body is needed — the group id comes from the route param.
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params

    // Require an authenticated user; admin authorization is enforced inside the RPC.
    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createClient()

    // Single atomic transaction: pick winner (seeded random), soft-delete prior
    // draw, insert new draw with audit seed/pool, contemplate quota, close group.
    // NOTE: cast needed because lib/supabase/types.ts is hand-customized and lacks
    // the execute_draw signature. Full type regen tracked in Story 4.4.
    const { data, error } = await (supabase.rpc as any)('execute_draw', {
      p_group_id: groupId,
    })

    if (error) {
      const mapped = DRAW_ERROR_MAP[(error as { message: string }).message]
      if (mapped) {
        return NextResponse.json({ error: mapped.message }, { status: mapped.status })
      }
      console.error('Error executing draw:', error)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error executing draw:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
