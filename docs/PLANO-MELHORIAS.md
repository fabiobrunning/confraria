# Plano de Melhorias — Confraria Pedra Branca

> Criado em 2026-07-29. Diagnóstico baseado em leitura do código e build de produção real (`npm run build`, Node 22, commit `303a4d2`).
> Status: **aguardando aprovação do operador**. Nada deste plano foi executado ainda.

---

## 1. Baseline medido

Números reais do build de produção, não estimativa:

| Métrica | Valor atual |
|---|---|
| JS compartilhado (todas as rotas) | 87,5 kB |
| First Load — `/dashboard` | 206 kB |
| First Load — `/members` | 204 kB |
| First Load — `/groups/[id]` | 201 kB |
| First Load — `/business-transactions` | 200 kB |
| Middleware (roda em toda navegação) | 74 kB |
| Rotas estáticas | 1 de 24 (`/quero-conhecer`) |
| `export const dynamic = 'force-dynamic'` | 17 arquivos |
| Páginas `'use client'` inteiras | 17 de 24 |
| `next/dynamic` (code-split sob demanda) | 0 ocorrências |
| Peso de `public/` | 11 MB |

---

## 2. Diagnóstico — o que está errado e onde

### 2.1 Velocidade

**P1 — Middleware faz chamada de rede em toda navegação, inclusive nas rotas públicas.**
`middleware.ts:39` executa `supabase.auth.getUser()`, que valida o JWT contra o servidor do Supabase Auth pela rede. O `matcher` (`middleware.ts:78`) captura **todas** as rotas, então `/`, `/quero-conhecer` e `/rsvp/[eventId]` — que são públicas e não leem sessão — pagam esse roundtrip à toa. São 74 kB de middleware executando antes de qualquer byte de página sair.
*Impacto:* latência fixa somada a cada navegação do app inteiro.

**P2 — 17 de 24 páginas são client components inteiros, com waterfall de 3 saltos.**
O padrão dominante é `'use client'` no `page.tsx` + `useEffect` + `fetch('/api/...')`. A sequência real até o primeiro dado na tela:

```
HTML sem dados → baixa o bundle JS → hidrata → useEffect dispara → fetch → render
```

Arquivos com esse padrão: `app/page.tsx`, `app/(protected)/members/page.tsx`, `app/(protected)/companies/page.tsx`, `app/(protected)/pre-register/page.tsx`, `app/(protected)/admin/pending-members/page.tsx`, `app/(protected)/admin/pre-registrations/page.tsx`, `app/(protected)/admin/link-company/page.tsx`, `app/(protected)/profile/ProfilePageClient.tsx`, `app/(protected)/members/components/MembersList.tsx`, `app/rsvp/[eventId]/page.tsx`, `app/quero-conhecer/components/ChatForm.tsx`.

**P3 — Infraestrutura de cache existe e está sendo ignorada pela metade do app.**
Já existem 11 hooks React Query em `hooks/` (`use-members.ts`, `use-dashboard-stats.ts`, `use-prospects.ts`, `usePreRegistrations.ts`, `useEvents.ts`, `use-business-transactions.ts`, `use-member-report.ts`…). Telas como `/admin/prospects`, `/admin/events` e `/business-transactions` usam. Mas `members/page.tsx` faz `fetch` na mão **enquanto `MembersList.tsx` — na mesma tela — usa `useMembers()`**. Duas estratégias concorrentes convivendo no mesmo fluxo. Sem cache, sair de uma tela e voltar refaz tudo do zero.

**P4 — `force-dynamic` em 17 rotas mata qualquer possibilidade de cache.**
Correto para telas com dado por usuário, mas aplicado indiscriminadamente. Listas de leitura pesada (empresas, eventos) poderiam ter revalidação.

**P5 — Zero code-splitting.** Nenhum `next/dynamic` no projeto. Componentes pesados e raros (modo apresentação do sorteio, modais grandes, gráficos) entram no bundle inicial de quem talvez nunca os abra.

### 2.2 Peso morto

**P6 — Dependências instaladas com zero imports no código:**
- `gsap` (~70 kB) — nenhum arquivo importa
- `@aios-fullstack/pro` — nenhum arquivo importa

**P7 — 7 libs presentes só no boilerplate do shadcn**, sem nenhuma tela consumindo: `recharts`, `embla-carousel-react`, `vaul`, `cmdk`, `input-otp`, `react-day-picker`, `react-resizable-panels`. Não pesam no bundle final (tree-shaking por rota), mas inflam install e build.

**P8 — Assets desproporcionais:**

| Arquivo | Tamanho | Situação |
|---|---|---|
| `public/videos/motion.mp4` | 7,8 MB | **Nenhum código referencia.** Vai pro deploy à toa |
| `public/videos/hero.mp4` | 2,2 MB | `autoPlay` sem `poster` e sem `preload` (`app/page.tsx:223`) — trava o LCP da landing |
| `public/logo-confraria.svg` | 415 kB | SVG de 415 kB. Carregado com `priority` na tela de login (`auth/page.tsx:115`) |
| `public/Logo_icone_br.png` | 391 kB | — |

Um SVG de 415 kB indica bitmap embutido ou paths não otimizados. Deveria ficar abaixo de 20 kB.

### 2.3 Animação

**P9 — Não existe sistema de motion, existem soluções avulsas.**
`framer-motion` aparece em **um** arquivo (`components/draw/DrawMachine.tsx`). O resto do app usa uma classe CSS solta `animate-fade-up`. Faltam:
- skeleton de carregamento nas listas (hoje: tela vazia ou spinner)
- transição entre rotas
- stagger em listas
- feedback de estado nos formulários

Isso importa além da estética: **skeleton bem-feito faz o app parecer rápido mesmo com o mesmo tempo de resposta.** Metade da percepção de lentidão hoje é ausência de feedback, não tempo de rede.

**P10 — Gotcha já documentado:** o spin do sorteio usa `setInterval(…, 60ms)`; o Chrome estrangula timers em aba de fundo para ~1/s. Registrado no `CLAUDE.md`, não é bug.

### 2.4 Cadastro

**P11 — Não existe autocadastro.** Só há dois caminhos de entrada:
1. Admin cria pré-cadastro → senha de 12 caracteres gerada → bcrypt (salt 12) → enviada por WhatsApp via Twilio
2. `/quero-conhecer` — chat público que grava um `prospect`, sem virar acesso

**P12 — Login por telefone com e-mail sintético.** `auth/page.tsx:67` monta `${cleanPhone}@confraria.local` para autenticar no Supabase. Funciona, mas amarra: recuperação de senha por e-mail real fica impossível, e trocar de telefone quebra o login.

**P13 — `ProfilePageClient.tsx` tem 1021 linhas.** Maior arquivo do projeto depois dos tipos gerados. Difícil de evoluir com segurança.

### 2.5 Qualidade

**P14 — Teste órfão.** Existe `app/api/admin/pre-registrations/__tests__/pre-registrations.test.ts` com 358 linhas, mas **não há test runner instalado** — nenhum `vitest` ou `jest` no `package.json`. Esse teste nunca rodou e nunca vai rodar como está. Cobertura real = 3 arquivos Playwright E2E (`api`, `auth`, `landing`).

**P15 — `CLAUDE.md` desatualizado.** Declara que client components usam React Query como padrão (linha 73). Na prática, metade usa `useEffect + fetch`. Documentação diverge do código.

**P16 — Duplicação em migrations.** `20251129000000_create_prospects_table.sql` e `20251129120000_create_prospects_table.sql` — mesmo nome, dois arquivos.

---

## 3. Plano de execução

Cinco ondas, ordenadas por ganho dividido por risco. **Ondas 1 e 2 não tocam no banco** — relevante porque o Supabase aqui é produção.

---

### Onda 1 — Velocidade ✅ EXECUTADA em 2026-07-29
**Risco: baixo · Não toca banco · Não muda comportamento visível**
**Branch:** `perf/onda-1-velocidade`

#### Resultado medido

Assets — o ganho maior:

| Item | Antes | Depois | Δ |
|---|---|---|---|
| **`public/` total** | **11 MB** | **2,3 MB** | **−79%** |
| `motion.mp4` (sem uso) | 7,8 MB | removido | −7,8 MB |
| `logo-confraria.svg` → `.png` | 415 kB | 15 kB | −96% |
| `Logo_icone_br.png` | 391 kB | 8,5 kB | −98% |
| `logo_confraria_br.png` | 57 kB | 42 kB | −26% |
| `confraria-pedra-branca.svg` (órfão) | 31 kB | removido | −31 kB |
| `hero-poster.jpg` (novo) | — | 16 kB | LCP deixa de ser o vídeo de 2,2 MB |

Bundles JS:

| Rota | Antes | Depois | Δ |
|---|---|---|---|
| `/companies` | 3,65 kB / 98,4 kB | **147 B / 87,7 kB** | **−11%** — virou Server Component |
| `/members/[id]` | 9,95 kB própria | 7,26 kB | −2,7 kB |
| `/profile` | 12,4 kB própria | 9,9 kB | −2,5 kB |
| `/groups/[id]/draw` | 47 kB própria | 46,5 kB | −0,5 kB |
| `/members` | 7,43 kB / 204 kB | 7,59 kB / **213 kB** | **+9 kB** ⚠️ |
| `/pre-register` | 3,44 kB / 191 kB | 3,63 kB / **200 kB** | **+9 kB** ⚠️ |
| Shared | 87,5 kB | 87,6 kB | ~igual |

**Sobre o +9 kB — honestidade sobre o trade-off.** `QueryProvider` já estava no root layout, então o core do React Query já era compartilhado. Os 9 kB são o `useQuery` em si (observer, lógica de retry), que só entra na rota que o usa. É custo único e cacheado, pago para eliminar o refetch completo a cada navegação de volta à tela. Vale para telas de uso repetido — **e é exatamente por isso que as telas admin de baixo tráfego ficaram de fora** (ver abaixo).

#### O que ficou de fora, e por quê

- **`admin/pending-members` e `admin/link-company` não foram migradas.** O dado do build mostrou que cada migração custa ~9 kB naquela rota. Em telas de baixo tráfego, o custo não se paga. `admin/link-company` consome `/api/admin/debug-links` e aparenta ser ferramenta de diagnóstico. Se quiser, migro — mas seria peso sem retorno proporcional.
- **Item 1.9 (revisar `force-dynamic`) não gerou mudanças.** Todas as 17 rotas são autenticadas e dependem de sessão para o RLS resolver o que o usuário pode ver. Cachear qualquer uma delas arriscaria vazar dado entre usuários. `force-dynamic` está correto onde está.

#### Achados novos durante a execução

| Achado | Gravidade |
|---|---|
| **`npm run lint` nunca funcionou** — não existe `.eslintrc` nem `eslintConfig`; `eslint-config-next` está instalado mas nunca foi ligado | Alta |
| **`MembersList.tsx` (449 linhas) é código morto** — ninguém importa | Média |
| **`useMembers` + `MembersList` foram escritos contra uma API que não existe** — esperam `{data, pagination}` com busca no servidor; `GET /api/members` devolve `{profiles}` cru, sem paginação, ignorando os params. Se alguém ligasse o componente, quebraria em runtime | Média |
| **13 dos 22 testes E2E já falhavam antes desta onda** — validam UI antiga (`landing.spec.ts:7` espera `h1` com "negócios com propósito"; o `h1` real diz "CONFRARIA". `auth.spec.ts:36` espera um texto que só existe como `alt` de imagem) | Alta |
| **O navegador do Playwright não estava instalado** — a suíte não rodava localmente | Média |

Os testes que validam esta onda **passaram**: redirect de rota protegida funcionou nas 8 rotas, e landing + `/quero-conhecer` carregam sem middleware.

#### Tarefas originais

| # | Tarefa | Arquivos | Ganho esperado |
|---|---|---|---|
| 1.1 | Restringir `matcher` do middleware às rotas protegidas; tirar `/`, `/quero-conhecer`, `/rsvp/*` | `middleware.ts` | Elimina 1 roundtrip de auth em toda rota pública |
| 1.2 | Remover `gsap` e `@aios-fullstack/pro` | `package.json` | Install e build mais leves |
| 1.3 | Apagar `public/videos/motion.mp4` (7,8 MB, sem uso) | `public/videos/` | −7,8 MB no deploy |
| 1.4 | Otimizar `logo-confraria.svg` (415 kB → alvo <20 kB) e `Logo_icone_br.png` | `public/` | LCP da tela de login |
| 1.5 | `poster` + `preload="none"` no vídeo do hero | `app/page.tsx:223` | LCP da landing |
| 1.6 | Migrar telas de `useEffect+fetch` para os hooks React Query já existentes | `members/page.tsx`, `companies/page.tsx`, `pre-register/page.tsx`, `admin/pending-members`, `admin/link-company`, `ProfilePageClient.tsx` | Cache entre navegações; fim do refetch ao voltar |
| 1.7 | Converter listas puras de leitura para Server Components | `companies/page.tsx`, `groups/page.tsx` | Corta o waterfall de 3 saltos |
| 1.8 | `next/dynamic` em componentes pesados e raros | `DrawPresentation.tsx`, modais grandes, `chart.tsx` | Bundle inicial menor |
| 1.9 | Revisar `force-dynamic` caso a caso; adotar revalidação onde couber | 17 arquivos | Cache onde é seguro |
| 1.10 | Rebuild e comparação contra o baseline da seção 1 | — | Prova numérica do ganho |

**Critério de aceite:** build passa, `npm run typecheck` limpo, First Load das rotas principais menor que o baseline, nenhuma regressão funcional nos 3 specs Playwright.

---

### Onda 2 — Animação e percepção de velocidade
**Risco: baixo · Não toca banco · Muda o que se vê**

| # | Tarefa | Escopo |
|---|---|---|
| 2.1 | Definir tokens de motion (duração, easing, distância) | Padrão único para o app inteiro |
| 2.2 | Skeleton loaders nas listas | membros, empresas, grupos, eventos, transações |
| 2.3 | Transição entre rotas | `app/(protected)/layout.tsx` |
| 2.4 | Stagger na entrada de listas e cards | componentes de lista |
| 2.5 | Estados de formulário animados | sucesso, erro, envio |
| 2.6 | Padronizar `framer-motion` como única lib de animação | remove o `animate-fade-up` avulso |
| 2.7 | Respeitar `prefers-reduced-motion` | acessibilidade — não opcional |

**Critério de aceite:** nenhuma tela mostra área vazia enquanto carrega; animações consistentes entre telas; peso adicionado ao bundle documentado.

---

### Onda 3 — Cadastro
**Risco: médio · Toca banco (vínculo cota↔membro) · DECIDIDA em 2026-07-29**

#### Decisões do operador

1. **Sem autocadastro público.** Cadastro é feito exclusivamente por administrador. O `/quero-conhecer` continua sendo captação de prospect, não vira acesso.
2. **Login permanece telefone + senha.** Mantém o e-mail sintético `{telefone}@confraria.local`. O P12 fica registrado como dívida técnica conhecida, não como trabalho desta onda.
3. **O usuário troca a própria senha depois** do primeiro acesso.
4. **O cadastro pelo admin passa a capturar, num fluxo só:** nome, celular, **grupo e cotas** que a pessoa tem.

#### O que já existe (não precisa ser construído)

- Cadastro por admin: `/pre-register` → `POST /api/members` já recebe `full_name`, `phone`, `role`, cria o usuário no Supabase Auth com senha temporária de 12 caracteres e exibe a senha ao admin para envio por WhatsApp
- Troca de senha pelo próprio usuário: `ProfilePageClient.tsx:415` via `supabase.auth.updateUser`
- Vínculo cota↔membro no banco: `quotas.member_id` (FK para `profiles`, `ON DELETE SET NULL`, com índice `idx_quotas_member_id`)
- Recuperação de senha: `/api/auth/forgot-password` + `ForgotPasswordModal`

#### O que falta

| # | Tarefa | Arquivos | Observação |
|---|---|---|---|
| 3.1 | Adicionar seleção de **grupo** e **cotas** ao formulário de cadastro | `app/(protected)/pre-register/page.tsx` | Carregar grupos ativos e cotas livres do grupo escolhido |
| 3.2 | `POST /api/members` passa a aceitar grupo + cotas e gravar `quotas.member_id` numa transação | `app/api/members/route.ts` | Criar membro e vincular cota tem que ser atômico — membro sem cota por falha parcial é pior que erro explícito |
| 3.3 | Validar disponibilidade da cota no servidor | `app/api/members/route.ts` | Cota já vinculada a outro membro não pode ser atribuída |
| 3.4 | Trocar validação manual por Zod no `POST /api/members` | `app/api/members/route.ts:65` | Hoje é `if (!full_name || !phone || !role)` — foge do padrão declarado no `CLAUDE.md` |
| 3.5 | Permitir editar o vínculo depois do cadastro | tela do membro / tela do grupo | Corrigir cota errada sem recadastrar a pessoa |
| 3.6 | Alinhar a regra de senha | `ProfilePageClient.tsx:403` | UI aceita 6 caracteres; `setPermanentPasswordSchema` exige 12 + maiúscula + minúscula + número. Uma das duas está errada — vale a do schema |
| 3.7 | Onboarding de primeiro acesso: forçar troca da senha temporária | fluxo pós-login | `pre_registration_attempts` já rastreia primeiro acesso |
| 3.8 | Quebrar `ProfilePageClient.tsx` (1021 linhas) | `app/(protected)/profile/` | Pré-requisito para mexer em perfil com segurança |

**Fora de escopo (decidido):** autocadastro público, aprovação em fila, migração para e-mail real, upload de foto de perfil.

⚠️ **Teste desta onda vai em grupo descartável** (`ZZ Teste (apagar)`), porque 3.2 e 3.3 gravam em `quotas`.

---

### Onda 4 — Funcionalidades
**Risco: variável · Escopo a confirmar com você**

Lacunas que o próprio código sugere — o dado existe, falta a tela:

| # | Proposta | Por que aparece | Esforço |
|---|---|---|---|
| 4.1 | Histórico de sorteios por grupo | Tabela `draws` guarda tudo (`seed`, `algorithm`, `drawn_numbers`) e nenhuma tela mostra | Baixo |
| 4.2 | Adicionar cotas a grupo existente | Hoje só dá pra criar cotas com o grupo vazio; a exclusão já existe, falta o inverso | Baixo |
| 4.3 | Tela de logs de atividade | `activity_logs` é populada e não tem visualização | Baixo |
| 4.4 | Busca global | Nenhuma busca cruzando membros/empresas/grupos | Médio |
| 4.5 | Notificações | Sorteio realizado, evento próximo, cadastro pendente | Médio |
| 4.6 | Dashboard do membro | Hoje o dashboard é mais administrativo que pessoal | Médio |
| 4.7 | Exportação de relatórios | `/api/reports/member/[id]` existe; sem UI de exportação ampla | Médio |

**Nada aqui está aprovado.** É o cardápio derivado do código, para você cortar e priorizar.

---

### Onda 5 — Qualidade e manutenção
**Risco: baixo**

| # | Tarefa | Origem |
|---|---|---|
| 5.1 | ✅ **Configurar ESLint** — feito em 2026-08-03 (ver nota abaixo) | Onda 1 |
| 5.2 | **Consertar os 13 testes E2E quebrados** — validam UI antiga, falham desde antes da Onda 1 | Onda 1 |
| 5.3 | **Documentar `npx playwright install`** no setup — o navegador não vinha instalado | Onda 1 |
| 5.4 | **Decidir sobre `MembersList.tsx` + `useMembers`** — código morto escrito contra uma API inexistente. Ou remover, ou implementar paginação/busca no `GET /api/members` e ligar o componente | Onda 1 |
| 5.5 | Instalar Vitest e fazer o teste órfão de 358 linhas rodar | P14 |
| 5.6 | Ampliar cobertura E2E: sorteio, cadastro, exclusão de cota | — |
| 5.7 | Atualizar `CLAUDE.md` — padrão de data fetching real | P15 |
| 5.8 | Resolver duplicação de migration `create_prospects_table` | P16 |
| 5.9 | Remover as 7 libs shadcn não usadas | P7 |
| 5.10 | Revisar os 3 arquivos acima de 780 linhas | — |
| 5.11 | **Tipar os 92 `any` explícitos** (35 arquivos) e só então ligar `@typescript-eslint/no-explicit-any` | 5.1 |
| 5.12 | **Resolver os 4 avisos de `react-hooks/exhaustive-deps`** — um por vez, cada um muda comportamento de render | 5.1 |

#### Nota sobre 5.1 — o que era e o que ficou

O diagnóstico original ("não existe `.eslintrc`") estava certo na conclusão e incompleto na causa. Existia um `eslint.config.js`, mas **inerte por dois motivos independentes**: era flat config e o ESLint instalado é o 8.57, que só lê flat config com `ESLINT_USE_FLAT_CONFIG=true`; e importava `typescript-eslint` e `eslint-plugin-react-refresh`, que nem estão no `package.json`. Era resíduo do projeto Vite original — ignorava `dist/`, diretório que não existe aqui. Como o Next não achava config reconhecível, `next lint` abria o wizard de setup e o comando nunca terminava.

Feito: `.eslintrc.json` estendendo `next/core-web-vitals` (o `eslint-config-next` 14.2.35 já estava instalado, casando com o Next 14), `eslint.config.js` removido, e um `eslint-disable-next-line` órfão apagado em `app/api/events/route.ts` — apontava para `@typescript-eslint/no-explicit-any`, regra que esta config não liga, e por isso virava **erro** de "rule not found".

Estado: `npm run lint` sai com código 0, 4 avisos de `exhaustive-deps` e nenhum erro. Os avisos são reais e ficaram para 5.12 — mexer em array de dependência de hook altera quando o efeito roda, e não é coisa de fazer em lote no mesmo commit que arruma configuração.

---

## 4. Decisões

### Resolvidas em 2026-07-29

| Questão | Decisão |
|---|---|
| Autocadastro público | **Não.** Cadastro só por administrador |
| Identidade de login | **Telefone + senha.** Mantém e-mail sintético `@confraria.local` |
| Troca de senha pelo usuário | **Sim**, após o primeiro acesso (já implementado, falta alinhar a regra) |
| Dados do cadastro | Nome, celular, **grupo e cotas** — num fluxo só |

### Ainda aberta — bloqueia a Onda 4

**Quais funções você quer?** A lista da Onda 4 é o cardápio que inferi lendo o código. Se o que você tem em mente não está lá, precisa entrar antes de priorizar.

---

## 5. Ordem recomendada

```
Onda 1 (velocidade)  ──┐
                       ├── podem rodar em sequência imediata, sem depender de nada
Onda 2 (animação)    ──┘

Onda 3 (cadastro)    ── DESBLOQUEADA (decisões tomadas em 2026-07-29)
Onda 4 (funções)     ── aguarda a lista de funções
Onda 5 (qualidade)   ── contínua, encaixa entre as outras
```

Recomendo começar pela Onda 1: é a de maior ganho por risco, não depende de nenhuma decisão, e estabelece a medição que vai provar o efeito das ondas seguintes. A Onda 3 já pode ser executada logo em seguida.

---

## 6. Como o ganho será verificado

Nenhuma onda é dada como concluída sem comparação numérica contra a seção 1:

- `npm run build` — tabela de First Load antes e depois
- `npm run typecheck` — sem erros
- `npx playwright test` — 3 specs passando
- Lighthouse na landing e no dashboard — antes e depois
- Peso de `public/` e do deploy

⚠️ **Lembrete permanente:** o Supabase deste projeto é produção. Qualquer teste destrutivo vai no grupo descartável `ZZ Teste (apagar)`, com limpeza posterior via service-role key.
