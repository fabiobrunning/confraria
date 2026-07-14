# EPIC-3: Brownfield Improvements — Confraria Pedra Branca

**Status:** PLANNING  
**Criado em:** 2026-06-29  
**Criado por:** Brownfield Discovery (@architect + @data-engineer + @ux-design-expert)  
**Referência:** `docs/analysis/technical-debt-assessment.md`  
**Prioridade:** Alta  

---

## Objetivo do Epic

Resolver as 10 principais dívidas técnicas identificadas no Brownfield Discovery de junho de 2026. Transformar o sistema de "funcional mas fragmentado" para "funcional e fluido" — priorizando as telas que Fabio usa diariamente (Membros, Empresas, Grupos) e os problemas de banco de dados que criam risco de inconsistência.

---

## Contexto

O sistema Confraria Pedra Branca está funcional. Home, sorteio, eventos e pré-cadastros estão bem. O problema é que as três telas mais usadas (Membros, Empresas, Grupos) usam padrões antigos de código, não seguem o Design System v2.0, e criam fluxos fragmentados que forçam o admin a navegar entre múltiplas telas para tarefas simples.

**Análise completa:** `docs/analysis/TECHNICAL-DEBT-REPORT.md`

---

## Stories

### Story 3.1 — Fix N+1 em Grupos (Quick Win)

**Status:** [ ] Draft  
**Dívida técnica:** DT-004  
**Esforço:** P (< 2h)  
**Arquivo:** `app/(protected)/groups/page.tsx`  

**Problema:**  
O server component de grupos executa uma query separada por grupo para buscar as cotas:
```typescript
// groups/page.tsx — N+1 atual
const groupsWithQuotas = await Promise.all(
  groups.map(async (group) => {
    const { data } = await supabase.from('quotas').select('status').eq('group_id', group.id)
  })
)
```
Com N grupos, isso gera N+1 queries ao Supabase. Com 10 grupos = 11 queries por pageload.

**Acceptance Criteria:**
- [ ] Substituir loop de queries individuais por um único SELECT com GROUP BY em `quotas`
- [ ] Resultado idêntico: `active_quotas` e `contemplated_quotas` por grupo
- [ ] Performance: 1 query em vez de N+1

**Implementação sugerida:**
```typescript
// Uma query só: busca todos os status de quotas de todos os grupos
const { data: quotaStats } = await supabase
  .from('quotas')
  .select('group_id, status')

// Agregar em memória
const quotaMap = (quotaStats || []).reduce((acc, q) => {
  if (!acc[q.group_id]) acc[q.group_id] = { active: 0, contemplated: 0 }
  if (q.status === 'active') acc[q.group_id].active++
  if (q.status === 'contemplated') acc[q.group_id].contemplated++
  return acc
}, {} as Record<string, { active: number; contemplated: number }>)
```

**Files:**
- `app/(protected)/groups/page.tsx`

---

### Story 3.2 — Membros: Integração com Pré-Cadastros + React Query

**Status:** [ ] Draft  
**Dívida técnica:** DT-001, DT-002  
**Esforço:** M (2-3 dias)  
**Arquivos principais:** `app/(protected)/members/page.tsx`, `hooks/`  

**Problema:**  
- A tela de Membros (`/members`) usa `useEffect + fetch()` — sem cache, sem retry
- Pré-cadastros são gerenciados em uma tela separada (`/admin/pre-registrations`), obrigando o admin a navegar entre duas telas para o mesmo fluxo
- `use-toast` legado em vez de Sonner
- Hardcoded `bg-yellow-500/10 border-yellow-500/50` no badge de pré-cadastro (fora do DS v2.0)

**Acceptance Criteria:**
- [ ] Migrar `members/page.tsx` para React Query (hook `useMembers`)
- [ ] Membros com `pre_registered = true` exibem botão "Enviar Credenciais" inline na mesma tela
- [ ] Substituir `use-toast` por Sonner em toda a tela de membros
- [ ] Badge de pré-cadastro usa tokens do DS v2.0 (`border-primary/40`, `text-primary/80`)
- [ ] Filtro por status: Todos / Ativos / Pré-cadastro
- [ ] Contagem no header: "X membros (Y pendentes)"
- [ ] Ação "Enviar WhatsApp" chama o endpoint existente `/api/admin/pre-registrations/[id]/resend-credentials`
- [ ] Sidebar: remover item "Pré-Cadastros" (fluxo está integrado em Membros)

**Files:**
- `app/(protected)/members/page.tsx`
- `hooks/use-members.ts` (novo ou refatorar existente)
- `components/Sidebar.tsx`

---

### Story 3.3 — Empresas: DS v2.0 + Self-Service para Membro

**Status:** [ ] Draft  
**Dívida técnica:** DT-003, DT-008  
**Esforço:** M (2-3 dias)  

**Problema:**  
- `/companies` (membro) não tem `PageContainer`, `PageHeader`, nem DS v2.0 — `useEffect + fetch()`, `use-toast` legado
- Membro não consegue cadastrar sua própria empresa sem o admin
- Admin usa `/admin/companies` separado — duplicação de código

**Acceptance Criteria:**
- [ ] Unificar `/companies` e `/admin/companies` em uma única rota com permissões condicionais
- [ ] Aplicar `PageContainer`, `PageHeader`, tokens DS v2.0 (`font-display`, gold)
- [ ] Migrar para React Query (hook `useCompanies`)
- [ ] Membro vê botão "Cadastrar Minha Empresa" — modal de criação abre
- [ ] Membro só pode cadastrar/editar sua própria empresa (via `member_companies`)
- [ ] Admin vê todas as empresas com ações CRUD completas (comportamento existente mantido)
- [ ] Substituir `use-toast` por Sonner
- [ ] Remover `/api/companies` e `/api/companies/route` duplicados — consolidar em um único endpoint

**Files:**
- `app/(protected)/companies/page.tsx`
- `app/(protected)/admin/companies/page.tsx`
- `components/companies/CompaniesClient.tsx`
- `components/companies/CreateCompanyModal.tsx`

---

### Story 3.4 — Grupos: Membro Acessa Detalhes do Seu Grupo

**Status:** [ ] Draft  
**Dívida técnica:** DT-010, DT-011  
**Esforço:** M (2-3 dias)  

**Problema:**  
- Card do grupo para membro tem `href="#"` — não vai a lugar nenhum
- Membro não vê suas cotas, posição no grupo, histórico de sorteios
- `GroupCard` usa `hover:shadow-lg` genérico em vez de tokens gold do DS v2.0
- `bg-success/10` CSS var pode não estar definida

**Acceptance Criteria:**
- [ ] Membro consegue abrir detalhes do grupo clicando no card
- [ ] Página de detalhe do grupo para membro mostra: nome do grupo, cotas do membro no grupo, histórico de sorteios do grupo
- [ ] `GroupCard` atualizado com hover gold (`hover:border-primary/50`, `hover:shadow-primary/20`)
- [ ] Badges usam tokens do DS v2.0 — remover `bg-success/10` e substituir por equivalente gold
- [ ] Admin continua tendo acesso à view de admin com ações (sorteio, editar cotas)

**Files:**
- `components/layout/GroupsPageClient.tsx`
- `app/(protected)/groups/[id]/page.tsx` (adicionar view de membro)

---

### Story 3.5 — Padronizar Toasts: Sonner em todo o sistema

**Status:** [ ] Draft  
**Dívida técnica:** DT-009  
**Esforço:** P (< 1 dia)  
**Dependência:** Stories 3.2 e 3.3 (que já migram as telas principais)  

**Problema:**  
Duas bibliotecas de toast coexistem: `use-toast.ts` (shadcn, aparece no topo) e Sonner (aparece embaixo). UX inconsistente — o membro não sabe onde olhar.

**Acceptance Criteria:**
- [ ] Todos os toasts do sistema usam Sonner
- [ ] `hooks/use-toast.ts` marcado como `@deprecated` ou removido se sem outras referências
- [ ] Comportamento de toast: mensagens de sucesso em verde, erros em vermelho, avisos em amarelo

**Files:**
- Buscar todos os `useToast()` e `toast({ title, description })` do padrão shadcn
- Substituir por `import { toast } from 'sonner'`

---

### Story 3.6 — Banco: Auditoria e Cleanup de Schema Legado

**Status:** [ ] Bloqueada (aguardando Fabio)  
**Dívida técnica:** DT-005, DT-006  
**Esforço:** P (código) + ação manual de Fabio no Supabase Dashboard  
**Bloqueador:** Fabio precisa rodar o SQL de audit no Supabase Dashboard  

**Problema:**  
- Migrations de junho 2026 existem mas não foram aplicadas pois dependem de um audit SQL primeiro
- Tabela `members` pode estar duplicando dados de `profiles` — decisão de deprecar aguarda verificação

**O que Fabio precisa fazer:**
1. Acessar Supabase Dashboard → SQL Editor
2. Executar `supabase/audit/01-audit-database-state.sql`
3. Copiar o output e compartilhar

**Após o output:**
- [ ] Analisar rows em `members` vs `profiles` — são espelhadas?
- [ ] Decidir: deprecar `members` ou manter como join table de grupos
- [ ] Aplicar migrations `20260624_cleanup_legacy_schema` e `20260624_cleanup_stale_data`
- [ ] Padronizar todas as RLS policies para `is_admin()` (DT-013)
- [ ] Remover função `handle_updated_at()` duplicada (manter apenas `update_updated_at_column`)

**Files:**
- `supabase/migrations/20260624_*.sql`
- Supabase Dashboard (ação manual)

---

### Story 3.7 — Login: Visual Premium DS v2.0

**Status:** [ ] Draft  
**Dívida técnica:** DT-015  
**Esforço:** P (< 1 dia)  

**Problema:**  
A tela de login provavelmente ainda está no estilo antigo (card branco/neutro). O Design System v2.0 especifica login com fundo escuro `#0c0a09` e blob dourado animado.

**Acceptance Criteria:**
- [ ] Tela de login com fundo `#0c0a09`
- [ ] Blob dourado animado como background element
- [ ] Form centralizado com card translúcido
- [ ] Logo / identidade Confraria no topo
- [ ] Input de telefone com máscara BR formatada
- [ ] Botão primário com tokens gold do DS v2.0
- [ ] Fontes: Archive para o logo/título, Inter para o form

**Files:**
- `app/(auth)/auth/page.tsx`

---

## Critérios de Sucesso do Epic

| Métrica | Hoje | Meta |
|---------|------|------|
| Telas com DS v2.0 completo | 3/10 | 8/10 |
| Telas usando React Query | 3/10 | 8/10 |
| Fluxos de admin que exigem múltiplas telas | 2 | 0 |
| Membros que conseguem fazer self-service de empresa | 0% | 100% |
| Queries por pageload em /groups | N+1 | 2 |
| Sistemas de toast | 2 | 1 |

---

## Ordem de Execução Recomendada

```
Story 3.1 (N+1 fix)           → Risco zero, impacto imediato
Story 3.5 (Toasts)            → Fundação para as demais telas
Story 3.2 (Membros)           → Mais impacto para Fabio
Story 3.3 (Empresas)          → Segunda prioridade
Story 3.4 (Grupos)            → Terceira prioridade
Story 3.7 (Login)             → Pode ser paralela a 3.4
Story 3.6 (DB cleanup)        → Bloqueada por Fabio — iniciar conversa
```

---

## Referências

| Documento | Caminho |
|-----------|---------|
| Arquitetura do sistema | `docs/analysis/system-architecture.md` |
| Schema completo | `docs/analysis/SCHEMA.md` |
| Audit do banco | `docs/analysis/DB-AUDIT.md` |
| Spec de frontend/UX | `docs/analysis/frontend-spec.md` |
| Assessment completo | `docs/analysis/technical-debt-assessment.md` |
| Relatório executivo | `docs/analysis/TECHNICAL-DEBT-REPORT.md` |
| Design System v2.0 | `docs/DESIGN.md` |
