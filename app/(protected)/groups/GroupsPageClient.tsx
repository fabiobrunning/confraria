'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Dices, ArrowUpRight } from 'lucide-react'
import { PageContainer, PageHeader, EmptyState } from '@/components/layout'
import { SearchBar } from '@/components/ui/search-bar'

interface Group {
  id: string
  name: string
  description: string | null
  asset_value: number
  total_quotas: number
  monthly_value: number
  is_active: boolean
  active_quotas: number
  contemplated_quotas: number
}

interface GroupsPageClientProps {
  groups: Group[]
  isAdmin: boolean
}

function GroupCard({
  group,
  isAdmin,
}: {
  group: Group
  isAdmin: boolean
}) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }
  const progressPercent =
    group.total_quotas > 0
      ? Math.min(
          100,
          Math.round((group.contemplated_quotas / group.total_quotas) * 100)
        )
      : 0

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg">{group.name}</CardTitle>
            <CardDescription>
              {group.total_quotas} cotas · {formatCurrency(group.monthly_value)} por mês
            </CardDescription>
          </div>
          <Badge
            variant={group.is_active ? 'default' : 'secondary'}
            className="shrink-0"
          >
            {group.is_active ? 'Ativo' : 'Encerrado'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="text-xs text-muted-foreground">Prêmio</p>
            <p className="font-semibold">{formatCurrency(group.asset_value)}</p>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="text-xs text-muted-foreground">Arrecadação mensal</p>
            <p className="font-semibold">
              {formatCurrency(group.monthly_value * group.total_quotas)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="outline" className="bg-success/10 flex-1 justify-center">
              {group.active_quotas} Ativas
            </Badge>
            <Badge variant="outline" className="bg-accent/10 flex-1 justify-center">
              {group.contemplated_quotas} Contempladas
            </Badge>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${progressPercent}%`,
              }}
            />
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-col sm:flex-row gap-2">
            <Button asChild variant="outline" className="flex-1">
              <Link href={`/groups/${group.id}`}>
                Editar
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            {group.active_quotas > 0 && (
              <Button asChild className="flex-1">
                <Link href={`/groups/${group.id}/draw`}>
                  <Dices className="h-4 w-4" />
                  Sortear
                </Link>
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function GroupsPageClient({ groups, isAdmin }: GroupsPageClientProps) {
  const [searchQuery, setSearchQuery] = useState('')

  // Filter groups based on search query
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return groups

    const query = searchQuery.toLowerCase()
    return groups.filter(
      (group) =>
        group.name?.toLowerCase().includes(query) ||
        group.description?.toLowerCase().includes(query)
    )
  }, [groups, searchQuery])

  return (
    <PageContainer>
      <PageHeader
        title="Consórcios"
        description="Grupos, cotas e sorteios da Confraria"
        action={
          isAdmin && (
            <Link href="/groups/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Grupo
              </Button>
            </Link>
          )
        }
      />

      {groups.length > 0 && (
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Buscar grupos por nome ou descrição..."
        />
      )}

      {groups.length === 0 ? (
        <EmptyState
          message="Nenhum grupo cadastrado"
          action={
            isAdmin && (
              <Link href="/groups/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Criar Primeiro Grupo
                </Button>
              </Link>
            )
          }
        />
      ) : filteredGroups.length === 0 ? (
        <EmptyState message="Nenhum grupo encontrado com os filtros aplicados" />
      ) : (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((group) => (
            <GroupCard key={group.id} group={group} isAdmin={isAdmin} />
          ))}
        </div>
      )}
    </PageContainer>
  )
}
