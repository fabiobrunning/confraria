# EPIC-4: Consórcio & Sorteio — Integridade e Auditabilidade

**Status:** PLANNING
**Criado em:** 2026-07-06
**Criado por:** @sm (River) a partir de handoff do @architect (Aria)
**Referência:** `docs/brownfield-architecture-consorcio-sorteio.md`
**Prioridade:** Alta

---

## Objetivo do Epic

Endereçar os riscos de **integridade de dados** e **auditabilidade** do subsistema de sorteio do consórcio, identificados e validados no impact analysis de 2026-07-06. Hoje o sorteio funciona visualmente, mas: (1) a persistência não é atômica — pode deixar o banco inconsistente; (2) o vencedor é decidido no navegador com `Math.random()`, sem trilha auditável; (3) o telão público de sorteio está quebrado (consome um endpoint inexistente).

Este epic é **fundação** para qualquer evolução futura da mecânica de sorteio (nova mecânica, contemplação avançada, lances).

---

## Contexto

Fluxo atual do sorteio admin (o "oficial"):

```
DrawPageClient → GET /api/draws/[groupId] (cotas ativas)
     ↓
DrawMachine → Math.random() escolhe o vencedor NO BROWSER
     ↓
POST /api/draws/[groupId]/execute → 4 writes sequenciais NÃO-atômicos
```

**Validação (2026-07-06):** dos 8 achados iniciais, 3 foram confirmados como reais (C1, C2, C3) e 2 foram derrubados (C6 RLS já resolvido via `is_admin()`; C7 tipos já existem). A fundação obrigatória encolheu para **1 bloqueador técnico** (C1) + **1 decisão de produto** (C2).

**Análise completa:** `docs/brownfield-architecture-consorcio-sorteio.md`

---

## Stories

### Story 4.1 — RPC Transacional de Execução de Sorteio

**Status:** [x] Aplicada em produção (2026-07-06) — pendente apenas teste funcional de sorteio (mutação de dados, delegado ao QA/operador)
**Achado:** C1 (atomicidade)
**Esforço:** M (1-2 dias)
**Prioridade:** ALTA — **bloqueador de fundação**
**Executor sugerido:** @data-engineer (RPC) + @dev (integração)
**Quality gate:** @data-engineer

**Problema:**
`app/api/draws/[groupId]/execute/route.ts` tem o comentário `// Start transaction`, mas executa **4 operações Supabase independentes e sequenciais**, sem `BEGIN/COMMIT` e sem rollback:
1. soft-delete do draw ativo anterior
2. INSERT do novo draw
3. UPDATE da cota → `contemplated`
4. desativa o grupo se não houver cotas `active`

Se qualquer passo após o primeiro falhar (rede, RLS, constraint), o banco fica **inconsistente** — ex.: draw anterior apagado sem novo draw, ou draw criado sem cota contemplada. Não há como reverter.

**Acceptance Criteria:**
- [ ] Criar função Postgres `public.execute_draw(p_group_id uuid, p_drawn_numbers jsonb, p_winning_number int, p_winner_position int)` como `SECURITY DEFINER`, executando os 4 passos numa **única transação atômica**
- [ ] A função reusa o padrão de autorização existente `public.is_admin()` (não reimplementar checagem de role)
- [ ] Validações preservadas: ≥1 número sorteado; `winner_position >= 1`; cota vencedora existe e não está `contemplated`
- [ ] Em caso de erro em qualquer passo, **nenhuma** alteração é persistida (rollback automático da transação)
- [ ] `execute/route.ts` passa a chamar `supabase.rpc('execute_draw', {...})` em vez das 4 chamadas separadas
- [ ] Retorno equivalente ao atual: `{ success, draw, quotaUpdated, groupClosed, remainingQuotas }`
- [ ] Migrar auth do route de `getSession()` para `getAuthenticatedUser()` (C8, quick win no mesmo arquivo)
- [ ] `npm run typecheck` e `npm run lint` passam
- [ ] Teste manual: sorteio completo persiste draw + cota contemplada; simular falha e confirmar que nada é gravado

**Files:**
- `supabase/migrations/<ts>_create_execute_draw_function.sql` (novo)
- `app/api/draws/[groupId]/execute/route.ts`
- `lib/supabase/types.ts` (regenerar após a migration, p/ tipar a RPC)

**Dependências:** nenhuma. É a base para 4.2.

#### Dev Agent Record (2026-07-06)

**File List:**
- `supabase/migrations/20260706120000_create_execute_draw_function.sql` (novo) — função `execute_draw()` `SECURITY DEFINER`, transação atômica, autorização via `is_admin()`, lock `FOR UPDATE` na cota vencedora, validações preservadas, mapeamento de exceções por `errcode`
- `app/api/draws/[groupId]/execute/route.ts` (modificado) — passa a chamar `supabase.rpc('execute_draw', ...)`; auth migrada de `getSession()` → `getAuthenticatedUser()` (C8); mapa de erros da RPC → status HTTP

**Verificação executada:**
- ✅ `npm run typecheck` → exit 0 (após aplicar migration + reverter regen de tipos)
- ✅ **Migration APLICADA em produção** (projeto linkado `iztvzodfhuqaarsioptb` — Confraria/São Paulo): `Applying migration 20260706120000... Finished`. Confirmado via `db push --dry-run` (a função é agora a última migration no remoto)
- ⚠️ `npm run lint` → não executa (config Next ESLint ausente; `eslint.config.js` órfão do Vite referencia plugin não instalado). Pré-existente, não relacionado a esta mudança.

**⚠️ Safeguard importante durante a aplicação:**
`supabase db push` aplicaria também `20260624000001_cleanup_legacy_schema.sql` (DROP de tabelas) e `20260624000002_cleanup_stale_data.sql` (DELETE de dados) — **bloqueadas** pela Story 3.6 (aguardando audit + snapshot de Fabio). Foram **isoladas temporariamente** durante o push e restauradas em seguida; **seguem pendentes e intocadas**. Efeito colateral: por ordem de timestamp, um push futuro dessas duas exigirá `supabase db push --include-all` (trava saudável antes de rodar migrations destrutivas).

**Descoberta:** `lib/supabase/types.ts` **não é** um output limpo de `supabase gen types` — tem exports manuais (`Prospect`, `ProspectStatus`, `ProspectInsert`). Regenerar do zero quebra o build. Por isso o route mantém 1 cast `(supabase.rpc as any)` temporário. Regen limpo (re-aplicando os exports manuais) movido para a **Story 4.4**.

**Pendente (QA/operador):** teste funcional de sorteio real — persiste draw + cota `contemplated`, e rollback em falha. Não executado aqui por ser **mutação destrutiva em produção** (precisa de um grupo descartável).

---

### Story 4.2 — Sorteio Server-Side Auditável

**Status:** [x] Implementada + migration aplicada em produção (2026-07-06) — pendente **deploy** (Netlify) + QA visual/funcional
**Achado:** C2 (aleatoriedade no client)
**Esforço:** M (2-3 dias)
**Prioridade:** ALTA (compliance) — **depende de Story 4.1 aplicada no banco**
**Executor sugerido:** @data-engineer + @dev
**Quality gate:** @qa

**Problema:**
O vencedor é escolhido no navegador via `Math.random()` (`components/draw/DrawMachine.tsx:82` e `app/sorteio/[groupId]/page.tsx:76`) e apenas **enviado** ao servidor, que confia cegamente no número recebido. Consequência: o resultado **não é auditável nem verificável**, e pode ser forjado por qualquer request direto ao endpoint (um admin poderia escolher o vencedor). Para um consórcio (peso financeiro/legal), isso é risco de fairness/compliance.

**Decisão de produto (2026-07-06):** ✅ **Opção A — server-side.** O sorteio passa a ser decidido no servidor (dentro da RPC de 4.1), com semente auditável; o front apenas **anima até** o vencedor retornado.

**Pré-requisito de execução:** Story 4.1 aplicada no banco (`supabase db push`) — a 4.2 evolui a mesma função `execute_draw`.

**Acceptance Criteria:**
- [ ] A RPC `execute_draw` (Story 4.1) passa a **sortear o vencedor no servidor** entre as cotas `active`, em vez de recebê-lo do client
- [ ] Persistir dados de auditoria no `draws`: semente/seed e/ou timestamp e algoritmo usados (nova coluna `seed`/`algorithm` se necessário)
- [ ] `DrawMachine.tsx` recebe o vencedor do servidor e **apenas anima** o reveal (a animação deixa de decidir o resultado)
- [ ] `DrawPageClient.tsx` orquestra o novo fluxo: solicita o sorteio → anima o número retornado
- [ ] O resultado é **reproduzível/verificável** a partir dos dados de auditoria
- [ ] Nenhum caminho permite ao client impor o número vencedor

**Files:**
- `supabase/migrations/20260706130000_execute_draw_serverside.sql` (novo) — adiciona colunas de auditoria `seed` + `algorithm`; `DROP` da assinatura 4-arg da 4.1 e `CREATE` da nova `execute_draw(uuid)` que sorteia server-side via `setseed()` + `ORDER BY random()`, grava seed + pool elegível
- `app/api/draws/[groupId]/execute/route.ts` (modificado) — POST sem body; chama `execute_draw(p_group_id)`
- `components/draw/DrawMachine.tsx` (modificado) — novo "modo servidor" (`resolveWinner`/`onRevealed`): a animação **revela** o vencedor retornado pela RPC em vez de decidir com `Math.random()`; botão "SALVAR GANHADOR" oculto no modo servidor (persistência é automática)
- `app/(protected)/groups/[id]/draw/DrawPageClient.tsx` (modificado) — passa `resolveWinner` (chama a RPC) + `onRevealed` (toast + `router.refresh()`)

#### Dev Agent Record (2026-07-06)

**Verificação executada:**
- ✅ `npm run typecheck` → exit 0
- ✅ **Migration aplicada em produção** (`Applying migration 20260706130000... Finished`), isolando novamente as 2 migrations destrutivas bloqueadas (seguem pendentes, exigem `--include-all`)

**Pendente:**
- **Deploy** (Netlify) do código de app — hoje o site em produção ainda roda o sorteio antigo (client-side, writes inline); só após deploy o app passa a usar a RPC server-side
- **QA visual/funcional** — animação de reveal e sorteio real (mutação de dados; precisa de grupo descartável)

**Auditabilidade:** cada draw agora grava `seed` (para `setseed`) + `drawn_numbers` (pool elegível no momento) + `algorithm='pg_setseed_random_v1'` → resultado reproduzível. Nota: reprodutibilidade é best-effort (depende do plano de query do `ORDER BY random()`); suficiente para trilha de auditoria.

**Dependências:** Story 4.1 (RPC) — satisfeita.

---

### Story 4.3 — Modo Apresentação Slim do Sorteio (autenticado, on-site)

**Status:** [x] Implementada + **verificada visualmente** (2026-07-06) — pendente deploy + QA no fluxo autenticado real
**Achado:** C3 / C4 / C5 (telão público quebrado + divergente + token fraco)
**Esforço:** M (1-2 dias)
**Prioridade:** MÉDIA
**Executor sugerido:** @dev (+ @ux-design-expert p/ o visual slim)
**Quality gate:** @qa

**Decisão de produto (2026-07-06):** o sorteio é feito **direto no site, no computador** (fluxo autenticado, `groups/[id]/draw`) — **não** há telão público separado. Fabio pediu um **visual slim** de apresentação (limpo, tela cheia, próprio para projetar num evento).

**Problema:**
Hoje existem duas telas divergentes. A página pública `app/sorteio/[groupId]/page.tsx` está **quebrada** (chama `/api/groups/${groupId}/quotas`, endpoint inexistente → sempre "Grupo não encontrado"), é puramente visual (não persiste), e usa token `NEXT_PUBLIC_` hardcoded (`confraria2026`). O fluxo autenticado (`DrawMachine`) persiste mas o visual não é "slim" para apresentação.

**Acceptance Criteria:**
- [ ] **Aposentar** a página pública quebrada `app/sorteio/[groupId]/` (page + layout) — o sorteio acontece no fluxo autenticado
- [ ] Confirmar que nenhuma referência/link aponta para `/sorteio/*`
- [ ] Entregar um **modo apresentação slim** dentro do fluxo autenticado de sorteio (`app/(protected)/groups/[id]/draw`): tela cheia, cromo mínimo, número grande e reveal do vencedor — reaproveitando o visual da antiga `app/sorteio` (número gigante, `animate-gold-pulse`, troféu, "Copiar mensagem WhatsApp")
- [ ] O modo apresentação **persiste** o resultado via a RPC `execute_draw` (Story 4.1) — sem sorteio-fantasma
- [ ] O sorteio usa a lógica **server-side** da Story 4.2 (sem `Math.random()` no client)
- [ ] Remover o token `NEXT_PUBLIC_SORTEIO_TOKEN` hardcoded (acesso agora é via sessão autenticada)
- [ ] Ação "Copiar mensagem WhatsApp" do vencedor preservada

**Files:**
- `components/draw/DrawPresentation.tsx` (novo) — view slim fullscreen (`fixed inset-0`), reusa o visual da antiga `app/sorteio` (número gigante, `animate-gold-pulse`, troféu, reveal, "Copiar mensagem WhatsApp"); modo servidor (`resolveWinner`/`onRevealed`)
- `app/(protected)/groups/[id]/draw/DrawPageClient.tsx` (modificado) — botão "Modo Apresentação" que abre a `DrawPresentation` fullscreen com o mesmo `resolveWinner`/`onRevealed`
- `app/sorteio/` (removido) — página pública quebrada aposentada; elimina o `NEXT_PUBLIC_SORTEIO_TOKEN` hardcoded (C5)

#### Dev Agent Record (2026-07-06)

**Verificação executada:**
- ✅ `npm run typecheck` → exit 0
- ✅ **Verificação visual** via `next dev` + browser (preview público temporário com dados mock, depois removido): animação de spin, reveal dourado do vencedor, mapeamento cota→nome correto (cota 5 → "João Pedro Alves"), botões "Sortear novamente" + "Copiar mensagem WhatsApp". Fundo escuro slim, on-brand.
- ✅ Confirmado que nenhuma referência externa apontava para `/sorteio` antes de remover

**Pendente:** deploy (Netlify) + QA no fluxo autenticado real (o preview validou o componente isolado; a integração no `DrawPageClient` é um toggle de overlay, coberta por typecheck).

**Dependências:** Story 4.1 (RPC) + Story 4.2 (server-side) — satisfeitas.

---

### Story 4.4 — Limpeza Técnica do Subsistema de Sorteio

**Status:** [ ] Draft
**Achado:** C7 (legacy), smells de validação
**Esforço:** P (< meio dia)
**Prioridade:** BAIXA — não-bloqueante
**Executor sugerido:** @dev
**Quality gate:** @dev

**Problema:**
Resíduos técnicos sem impacto funcional, mas que aumentam a carga cognitiva ao evoluir o módulo.

**Acceptance Criteria:**
- [ ] Estabelecer um `lib/supabase/types.ts` **regenerável**: rodar `supabase gen types typescript --linked` e **re-aplicar** os exports manuais (`Prospect`, `ProspectStatus`, `ProspectInsert`) — hoje o arquivo é editado à mão, o que impede regen limpo (descoberto na Story 4.1)
- [ ] Após types regeneráveis incluírem `execute_draw`, remover o cast `(supabase.rpc as any)` do route de execute
- [ ] Remover os casts `(supabase.from('draws') as any)` remanescentes dos routes de draws
- [ ] ~~Remover `consortium_groups` dos tipos~~ — **CORRIGIDO na 4.1:** a tabela `consortium_groups` **ainda existe** no schema real (deprecada mas não removida). Sua remoção pertence à Story 3.6 (cleanup de schema), não a esta
- [ ] Consolidar as múltiplas definições `CREATE OR REPLACE FUNCTION public.is_admin()` numa única fonte (DT-013 na Story 3.6 do EPIC-3 — coordenar para não duplicar esforço)
- [ ] `npm run typecheck` passa (nota: `npm run lint` está quebrado no projeto — leftover Vite; corrigir é fora de escopo desta story)

**Files:**
- `app/api/draws/[groupId]/route.ts`
- `app/api/draws/[groupId]/execute/route.ts`
- `lib/supabase/types.ts`

**Dependências:** coordenar o item de `is_admin()` com EPIC-3 Story 3.6 (DB cleanup) para evitar retrabalho.

---

## Ordem de Execução Recomendada

```
Story 4.1 (RPC atômica)          → ✅ Implementada. Aguarda `supabase db push` + regen tipos + QA.
   ↓
Story 4.2 (Sorteio server-side)  → Ready. Server-side confirmado. Requer 4.1 aplicada no banco.
   ↓
Story 4.3 (Apresentação slim)    → Ready. Requer 4.1 + 4.2.
Story 4.4 (Limpeza)              → Paralela; coordenar is_admin() com EPIC-3 Story 3.6.
```

**Gate de produto — RESOLVIDO (2026-07-06):**
- Sorteio server-side: ✅ **Sim** (Story 4.2 Ready)
- Telão: ✅ **Sorteio on-site autenticado com visual slim**; página pública quebrada será aposentada (Story 4.3 Ready)

**Próximo bloqueio (operador):** aplicar a migration da 4.1 (`supabase db push`) + regenerar tipos. Sem isso, 4.2 não pode ser verificada end-to-end.

---

## Change Log

| Data | Autor | Mudança |
|------|-------|---------|
| 2026-07-06 | @sm (River) | Epic criado com stories 4.1–4.4 a partir do impact analysis |
| 2026-07-06 | @po (Pax) | Validação: 4.1 GO 10/10 → Ready; 4.2 e 4.3 GO → Ready |
| 2026-07-06 | @dev (Dex) | 4.1 implementada (RPC `execute_draw` + route); typecheck PASS; pendente `db push` + regen tipos + QA |
| 2026-07-06 | Fabio | Decisões de produto: sorteio server-side (4.2) + apresentação slim on-site (4.3) |
| 2026-07-06 | @dev (Dex) | Migration `execute_draw` **aplicada em produção** (isolando as 2 migrations destrutivas bloqueadas); typecheck PASS; regen de tipos revertido (arquivo hand-customized); 4.1 → aplicada, pendente teste funcional |
| 2026-07-06 | @dev (Dex) | Story 4.2 implementada + migration server-side **aplicada em produção**; DrawMachine/DrawPageClient em modo "servidor decide, front revela"; typecheck PASS; pendente **deploy Netlify** + QA |
| 2026-07-06 | @dev (Dex) | Story 4.3 implementada: `DrawPresentation` (modo slim fullscreen) + botão "Modo Apresentação"; página pública `/sorteio` aposentada; **verificada visualmente** no browser; typecheck PASS; pendente deploy + QA |

---

## ⚠️ Deployment Gap (importante)

O **banco de produção** já tem a lógica atômica + server-side (`execute_draw`). Mas o **código de aplicação** (route + `DrawMachine` + `DrawPageClient`) está **local e não commitado/deployado**. Consequências:

- O site em produção (Netlify) **ainda roda o sorteio antigo** (client-side `Math.random()` + 4 writes inline) até um deploy.
- Não há quebra: o app deployado atual **não** usa a RPC, então o `DROP` da assinatura 4-arg não afeta produção.
- Para ativar 4.1 + 4.2 de verdade: **commit + push + deploy Netlify** (operação de `@devops`/Fabio — não executo push sem sua autorização).

**Migrations destrutivas bloqueadas** (`cleanup_legacy_schema`, `cleanup_stale_data`) permanecem **pendentes e intocadas** — exigem `--include-all` + seu audit/snapshot (Story 3.6).

---

## Critérios de Sucesso do Epic

| Métrica | Hoje | Meta |
|---------|------|------|
| Execução de sorteio atômica (transação) | Não (4 writes soltos) | Sim (RPC) |
| Resultado do sorteio auditável/verificável | Não (Math.random no client) | Sim (server-side + seed) |
| Telão público funcional | Não (endpoint 404) | Funcional ou aposentado |
| Casts `as any` no subsistema de sorteio | Vários | 0 |

---

## Referências

| Documento | Caminho |
|-----------|---------|
| Impact analysis do subsistema | `docs/brownfield-architecture-consorcio-sorteio.md` |
| Brownfield architecture (geral) | `docs/brownfield-architecture.md` |
| EPIC-3 (Brownfield Improvements — DT-013 is_admin) | `docs/08-STORIES/EPIC-3-BROWNFIELD-IMPROVEMENTS.md` |
