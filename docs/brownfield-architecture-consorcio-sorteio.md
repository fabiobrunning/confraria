# Confraria Pedra Branca — Brownfield Architecture: Consórcio & Sorteios (Enhancement Impact Analysis)

> **Escopo:** Documento focado no subsistema de **Consórcio / Grupos / Cotas / Sorteios**, preparado para orientar melhorias (nova mecânica de sorteio, contemplação, lances). Complementa o `docs/brownfield-architecture.md` geral. Documenta o **estado real**, incluindo bugs, features quebradas e riscos de integridade.

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2026-07-06 | 1.0 | Impact analysis do subsistema consórcio/sorteio | Aria (@architect) |

---

## 1. Mapa do Subsistema (estado atual)

### Tabelas envolvidas

| Tabela | Colunas-chave | Migration de origem | Observações |
|--------|---------------|---------------------|-------------|
| `groups` | `name`, `description`, `is_active`, `asset_value`, `total_quotas`, `monthly_value`, `adjustment_type` (enum `monthly`/`annual`/`none`), `adjustment_value` | `..._add_consortium_fields_to_groups`, `..._add_adjustment_type_to_groups` | Substituiu `consortium_groups` (deprecado em `20260210130000`) |
| `quotas` | `group_id`, `quota_number`, `member_id` (nullable), `status` (`active`/`contemplated`) | `20251002190327_create_quotas_table` | `UNIQUE(group_id, quota_number)`; trigger `updated_at`; RLS via `auth.jwt()->>'role'` |
| `draws` | `group_id`, `winning_quota_id`, `winning_number`, `drawn_numbers` (JSONB), `winner_position`, `draw_date`, `deleted_at` | `20251126000000_create_draws_table` | RLS via subquery a `profiles`; constraint `winner_position >= 1` (relaxada de `>= 5`) |

**Sem tabela de `lances`/`bids`.** Não existe conceito de lance/contemplação por lance no schema atual — seria net-new.

### Arquivos do subsistema

**Backend (API):**
- `app/api/draws/[groupId]/route.ts` — `GET` (estado atual + cotas disponíveis + grupo) e `DELETE` (reset via soft delete)
- `app/api/draws/[groupId]/execute/route.ts` — `POST` (executa e persiste o sorteio)

**Frontend admin (autenticado):**
- `app/(protected)/groups/page.tsx` + `GroupsPageClient.tsx` — listagem
- `app/(protected)/groups/new/page.tsx` — criação
- `app/(protected)/groups/[id]/page.tsx` + `GroupDetailClient.tsx` — detalhe do grupo
- `app/(protected)/groups/[id]/draw/page.tsx` + `DrawPageClient.tsx` — tela de sorteio admin
- `components/draw/DrawMachine.tsx` — componente visual da máquina de sorteio (client-side)

**Frontend público (não autenticado):**
- `app/sorteio/[groupId]/page.tsx` + `layout.tsx` — página pública de sorteio (telão/apresentação)

### Fluxo atual (sorteio admin — o "oficial")

```
DrawPageClient  →  GET /api/draws/[groupId]        (carrega cotas ativas + draw vigente)
     ↓
DrawMachine     →  Math.random() escolhe o número no BROWSER
     ↓ (onDrawComplete: drawnNumbers, winner, position)
DrawPageClient  →  POST /api/draws/[groupId]/execute
     ↓
execute route   →  1. soft-delete draw ativo anterior
                   2. INSERT novo draw
                   3. UPDATE quota → 'contemplated'
                   4. se nenhuma cota 'active' restante → groups.is_active = false
```

---

## 2. Constraints e Gotchas Críticos (leia ANTES de evoluir)

> Estes achados alteram materialmente o esforço e o desenho de qualquer enhancement de sorteio.

### 🔴 C1 — A "transação" do `execute` NÃO é atômica

`app/api/draws/[groupId]/execute/route.ts` tem o comentário `// Start transaction` mas executa **4 operações Supabase sequenciais e independentes**. Não há `BEGIN/COMMIT`. Se qualquer passo após o primeiro falhar (ex.: rede, RLS, constraint), o banco fica **inconsistente**: draw anterior já soft-deletado sem novo draw, ou draw criado sem cota contemplada. **Nenhum rollback.**
→ **Implicação:** qualquer nova mecânica DEVE mover a execução para uma **função Postgres (RPC) `SECURITY DEFINER`** transacional, chamada via `supabase.rpc(...)`. Isso resolve C1 e C4 de uma vez.

### 🔴 C2 — O sorteio é decidido no CLIENT com `Math.random()`

Tanto `DrawMachine.tsx` (linha ~82) quanto `app/sorteio/[groupId]/page.tsx` (linha ~76) escolhem o vencedor no navegador via `Math.random()`, e apenas **enviam o resultado** ao servidor. O `execute` **confia cegamente** no `winningNumber` recebido.
→ **Implicação de negócio:** o resultado **não é auditável nem verificável** e pode ser forjado por qualquer request ao endpoint (um admin pode escolher o vencedor). Para um consórcio (peso financeiro/legal), isso é risco de fairness/compliance. Qualquer "nova mecânica de sorteio" séria deve fazer o **sorteio no servidor** com semente auditável (ex.: `draws.seed`, timestamp, hash verificável) e retornar o vencedor para animação — não o contrário.

### 🔴 C3 — A página pública de sorteio está QUEBRADA

`app/sorteio/[groupId]/page.tsx` faz `fetch('/api/groups/${groupId}/quotas')`. **Esse endpoint não existe** — não há `app/api/groups/` no projeto (a API de sorteio é `/api/draws/[groupId]`). Resultado: sempre cai em `setGroup(null)` → "Grupo não encontrado". A página pública **nunca carrega dados**.
→ **Implicação:** se o enhancement envolve o telão público, isto precisa ser corrigido primeiro (criar o endpoint público de cotas OU apontar para `/api/draws/[groupId]`). Além disso, o sorteio público é **puramente visual** — não persiste nada no banco (diverge do fluxo admin).

### 🟠 C4 — Duas implementações de sorteio divergentes

| Aspecto | Admin (`DrawMachine` + `execute`) | Público (`app/sorteio`) |
|---------|-----------------------------------|--------------------------|
| Persiste no DB | Sim (draws + quota) | **Não** (só visual) |
| Fonte de cotas | `/api/draws/[groupId]` (existe) | `/api/groups/[groupId]/quotas` (**404**) |
| Auth | Sessão admin | Token público hardcoded |
| Aleatoriedade | `Math.random()` client | `Math.random()` client |

Manter duas máquinas de sorteio dobra o custo de qualquer mudança de mecânica. **Recomendação:** unificar a lógica de sorteio (idealmente server-side) e ter as duas telas consumindo a mesma fonte.

### 🟠 C5 — Token público hardcoded e exposto

`const ACCESS_TOKEN = process.env.NEXT_PUBLIC_SORTEIO_TOKEN || 'confraria2026'`. Fallback hardcoded fraco, e por ser `NEXT_PUBLIC_` fica **visível no bundle** de qualquer forma. O "acesso restrito" é ilusório.

### ✅ C6 — RLS: RESOLVIDO (era suspeita, validado como não-bloqueador)

**Validação (2026-07-06):** A suspeita de inconsistência de RLS **não se confirma no estado final**. O time já padronizou tudo:
- `20251002193833_fix_quotas_rls_policies.sql` criou `public.is_admin()` (`SECURITY DEFINER STABLE`) e refez as policies de `quotas` para usá-la.
- `20260217160000_fix_all_rls_circular_references.sql` migrou **todas** as tabelas (incl. `draws`, `profiles`, `business_transactions`, `activity_logs`, `member_companies`, `pre_registration_attempts`) para `public.is_admin()`, **eliminando** os lookups inline em `profiles` e o abordagem `auth.jwt()->>'role'` (documentada pelo próprio time como "doesn't work correctly").

Estado atual: **estratégia RLS consistente** via `is_admin()` SECURITY DEFINER (que bypassa a RLS de `profiles`, resolvendo a recursão). **Não é bloqueador.**
→ *Smell leve remanescente:* há múltiplas definições `CREATE OR REPLACE FUNCTION is_admin()` em migrations diferentes (a última vence). Sem impacto funcional; apenas consolidar em futura limpeza.

### ✅ C7 — Tipos: CORRIGIDO (minha suspeita estava ERRADA)

**Validação (2026-07-06):** `draws`, `quotas` e `groups` **ESTÃO** em `lib/supabase/types.ts` (linhas 332, 772, 477). Os `as any` nos routes são **legacy desnecessário** (foram escritos antes da regeneração dos tipos, ou nunca removidos), **não** ausência de tipos.
→ **Não é bloqueador.** Ação opcional de limpeza: remover os `as any` dos routes de draws e apagar o tipo **stale** `consortium_groups` (tabela deprecada, ainda presente nos tipos, linha 302).

### 🟡 C8 — Auth fraca nos routes de sorteio

`GET`/`POST`/`DELETE` de draws usam `supabase.auth.getSession()` (não revalida JWT no servidor), diferente do `getUser()` do middleware. Ao tocar nesses routes, migrar para `getAuthenticatedUser()`.

---

## 3. Enhancement Impact Analysis

> Como o enhancement exato ainda não foi fixado, abaixo estão os três vetores mencionados. Cada um lista **arquivos a modificar**, **arquivos novos**, **integração** e **risco**.

### Cenário A — Nova mecânica de sorteio (server-side, auditável)

**Objetivo típico:** tornar o sorteio justo/verificável e atômico (resolve C1, C2, C4).

**Arquivos a modificar:**
- `app/api/draws/[groupId]/execute/route.ts` — passar a **executar o sorteio no servidor** (ou validar contra semente), chamar RPC transacional.
- `components/draw/DrawMachine.tsx` — receber o vencedor do servidor e **apenas animar** até ele (a animação vira "reveal", não decisão).
- `app/(protected)/groups/[id]/draw/DrawPageClient.tsx` — orquestrar o novo fluxo (pedir sorteio → animar resultado).
- `lib/supabase/types.ts` — regenerar (C7).

**Arquivos novos:**
- `supabase/migrations/<ts>_create_execute_draw_function.sql` — função Postgres `execute_draw(group_id, ...)` `SECURITY DEFINER`, atômica: sorteia entre cotas `active`, insere draw, marca cota, fecha grupo se esgotado, grava semente/seed auditável.
- (opcional) coluna `draws.seed` / `draws.algorithm` para auditoria.

**Integração:** middleware/auth inalterados; RLS deve permitir a RPC (definer). React Query invalida `['draws', groupId]` e `['quotas', groupId]` após execução.

**Risco:** médio-alto. Mudança de fonte de verdade da aleatoriedade + migração de dados. **Pré-requisito:** resolver C1/C7.

### Cenário B — Contemplação (regras além do sorteio simples)

**Objetivo típico:** contemplar por sorteio E/OU por outros critérios; controlar ciclo (1 contemplação/mês por grupo), reversão, histórico.

**Arquivos a modificar:**
- `app/api/draws/[groupId]/execute/route.ts` — lógica de elegibilidade (ex.: cota não pode estar em atraso), período.
- `supabase/migrations/*` — possível `contemplations` table separada de `draws` (hoje contemplação = `quotas.status='contemplated'`, sem data/motivo/rastreio de "como").
- `GroupDetailClient.tsx` — exibir histórico de contemplações.

**Arquivos novos:**
- `supabase/migrations/<ts>_create_contemplations.sql` — se separar contemplação de sorteio (recomendado: contemplação pode vir de sorteio OU lance).
- `app/api/groups/[groupId]/contemplations/route.ts` — histórico.

**Integração:** afeta a regra "fecha grupo quando todas contempladas" (passo 4 do execute). Ver `quotas.status` — hoje é binário (`active`/`contemplated`); contemplação com motivo exige mais estados ou tabela dedicada.

**Risco:** médio. Principalmente modelagem de dados. Cuidar da migração de `quotas.status`.

### Cenário C — Lances (contemplação por lance)

**Objetivo típico:** membros ofertam lances; maior lance (ou regra) é contemplado.

**Arquivos novos (net-new — não existe hoje):**
- `supabase/migrations/<ts>_create_bids.sql` — tabela `bids` (`group_id`, `quota_id`/`member_id`, `amount`, `bid_type` (livre/fixo), `period`, `status`, RLS).
- `lib/schemas/bids.ts` — Zod schemas (seguir padrão de `lib/schemas/events.ts`).
- `app/api/groups/[groupId]/bids/route.ts` + `[bidId]/route.ts` — CRUD + apuração.
- `app/(protected)/groups/[id]/bids/` — UI de lances (admin) e/ou área do membro.
- `hooks/use-bids.ts` — React Query (seguir `hooks/use-members.ts`).

**Arquivos a modificar:**
- Fluxo de contemplação (Cenário B) para aceitar "contemplado por lance".
- `execute` / RPC para considerar lance vencedor no período antes/depois do sorteio.

**Integração:** interage com `adjustment_value`/`monthly_value` (cálculo financeiro do lance sobre saldo). Notificação do resultado pode reusar `lib/twilio/*` (WhatsApp).

**Risco:** alto. Subsistema novo + regras financeiras + integração com sorteio existente.

---

## 4. Recomendações antes de construir (ordem sugerida — pós-validação 2026-07-06)

> A validação **reduziu** a fundação obrigatória: C6 já está resolvido e C7 era falso positivo. Sobra **1 bloqueador técnico real** (C1) + **1 decisão de produto** (C2).

| # | Ação | Motivo | Bloqueia? |
|---|------|--------|-----------|
| 1 | **Mover `execute` para RPC Postgres transacional** (reusar padrão `is_admin()`/`SECURITY DEFINER` já existente) | Resolve atomicidade (C1) — **único bloqueador técnico** | **Sim**, p/ Cenário A/B/C |
| 2 | **Decidir** server-side vs client-side randomness | Fairness/auditoria (C2) — decisão de produto/compliance | Sim p/ Cenário A; recomendado sempre |
| 3 | Corrigir OU aposentar `app/sorteio` público | Feature quebrada (C3/C4/C5) | Só se telão público estiver no escopo |
| 4 | Migrar auth dos routes de draws p/ `getAuthenticatedUser()` | Auth forte (C8) | Recomendado (não bloqueia) |
| — | ~~Regenerar tipos~~ | ~~C7~~ — **falso positivo, tipos já existem** | ❌ desnecessário |
| — | ~~Padronizar RLS~~ | ~~C6~~ — **já feito via `is_admin()`** | ❌ desnecessário |

**Limpezas opcionais (não-bloqueantes):** remover `as any` dos routes de draws; apagar tipo stale `consortium_groups`; consolidar definições duplicadas de `is_admin()`.

---

## 5. Ganchos de integração (resumo)

- **Auth:** `middleware.ts` (edge) + `lib/supabase/server.ts` (`getAuthenticatedUser`, `createAdminClient`)
- **Validação:** padrão Zod em `lib/schemas/*` (espelhar `events.ts`)
- **Data fetching:** React Query nos hooks `hooks/use-*.ts` (`staleTime: 60s`, `retry: 1`)
- **Resposta de API:** `lib/api-response.ts` (`apiSuccess`/`apiError`) — **os routes de draws ainda NÃO usam esse padrão** (retornam `NextResponse.json` cru); alinhar ao evoluir
- **Notificação de resultado:** `lib/twilio/send-message.ts` (WhatsApp)
- **Financeiro:** `groups.asset_value`, `monthly_value`, `adjustment_type`, `adjustment_value` (NUMERIC 15,2)

---

## Próximo passo sugerido

Fixe o enhancement exato (A, B ou C) e eu gero o **plano de implementação** (`*create-plan`) ou faço handoff para `@sm` criar as stories com estas dependências já mapeadas. Recomendo tratar os itens **#1 e #2 da seção 4 como stories de fundação** antes de qualquer feature nova — sem elas, qualquer mecânica nova herda os bugs de atomicidade e tipagem.
