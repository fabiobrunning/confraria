import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DrawPageClient from './DrawPageClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function DrawPage({ params }: Props) {
  const { id: groupId } = await params
  const supabase = await createClient()

  // Verify authentication
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect('/auth')
  }

  // Verify admin role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if ((profile as { role: string } | null)?.role !== 'admin') {
    redirect('/dashboard')
  }

  // Get group
  const { data: group } = await supabase
    .from('groups')
    .select('*')
    .eq('id', groupId)
    .single()

  if (!group) {
    notFound()
  }

  // Get ALL quotas of the group (names must resolve even after the winner
  // becomes contemplated mid-celebration — router.refresh() re-fetches this).
  // The active-only pool is derived client-side in DrawPageClient.
  const { data: quotas } = await supabase
    .from('quotas')
    .select(
      `
      id,
      quota_number,
      name,
      status,
      member:profiles(id, full_name)
    `
    )
    .eq('group_id', groupId)
    .order('quota_number')

  // Get existing active draw
  const { data: existingDraw } = await supabase
    .from('draws')
    .select('*')
    .eq('group_id', groupId)
    .is('deleted_at', null)
    .single()

  return (
    <DrawPageClient
      group={group}
      quotas={quotas ?? []}
      existingDraw={existingDraw}
    />
  )
}
