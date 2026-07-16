import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import GroupDetailClient from './GroupDetailClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function GroupDetailPage({ params }: Props) {
  const { id: groupId } = await params
  const supabase = await createClient()

  // Verify admin role
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect('/auth')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if ((profile as { role: string } | null)?.role !== 'admin') {
    redirect('/groups')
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

  // Get quotas with member info
  const { data: quotasData } = await supabase
    .from('quotas')
    .select(
      `
      id,
      quota_number,
      name,
      status,
      member_id,
      member:profiles(id, full_name)
    `
    )
    .eq('group_id', groupId)
    .order('quota_number')

  const quotas = quotasData as Array<{
    id: string
    quota_number: number
    name: string | null
    status: string
    member_id: string | null
    member: { id: string; full_name: string } | null
  }> | null

  // Get all members for dropdown
  const { data: membersData } = await supabase
    .from('profiles')
    .select('id, full_name')
    .order('full_name')

  const members = membersData as Array<{ id: string; full_name: string }> | null

  // Get active quotas count for draw eligibility
  const activeQuotasCount = quotas?.filter((q) => q.status === 'active').length ?? 0

  return (
    <GroupDetailClient
      group={group}
      quotas={quotas ?? []}
      members={members ?? []}
      activeQuotasCount={activeQuotasCount}
    />
  )
}
