# Confraria Pedra Branca — Brownfield Architecture Document

> **Propósito:** Este documento captura o **ESTADO ATUAL REAL** do codebase da Confraria Pedra Branca — incluindo dívida técnica, workarounds e padrões do mundo real. Serve como referência para agentes de IA e desenvolvedores trabalhando em melhorias. **Não é** um documento aspiracional: documenta o que EXISTE, não o ideal.

## Introduction

Sistema de gestão de consórcios e networking para um clube de membros (members' club). Plataforma web construída com Next.js 14 (App Router) + Supabase, originalmente gerada via **Lovable** (lovable.dev) e posteriormente migrada/mantida em IDE local.

### Document Scope

Documentação **abrangente de todo o sistema** (nenhum enhancement específico foi delimitado no momento da geração). Existe um PRD em `docs/prd.md` e material de análise em `docs/analysis/` que devem ser consultados para contexto de produto.

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2026-07-06 | 1.0 | Análise brownfield inicial | Aria (@architect) |

---

## Quick Reference — Key Files and Entry Points

### Arquivos críticos para entender o sistema

- **Entry / Layout raiz:** `app/layout.tsx`, `app/page.tsx` (homepage pública), `app/not-found.tsx`
- **Middleware de auth (Edge):** `middleware.ts` — protege rotas, valida JWT via `getUser()`
- **Clientes Supabase:** `lib/supabase/client.ts` (browser), `lib/supabase/server.ts` (server + admin/service-role)
- **Tipos do banco:** `lib/supabase/types.ts` (gerado do schema Supabase)
- **Validação (Zod):** `lib/schemas.ts`, `lib/schemas/events.ts`, `lib/pre-registration/schemas.ts`
- **Padrão de resposta de API:** `lib/api-response.ts` (`apiSuccess()` / `apiError()`)
- **Rate limiting:** `lib/rate-limit.ts` (⚠️ in-memory)
- **Log de atividade:** `lib/activity-log.ts` (fire-and-forget)
- **Server Actions:** `app/actions/auth.ts`
- **Lógica de negócio central (pré-cadastro):** `lib/pre-registration/server-service.ts`, `lib/pre-registration/generate-password.ts`, `lib/pre-registration/message-templates.ts`
- **Integração WhatsApp/SMS:** `lib/twilio/client.ts`, `lib/twilio/send-message.ts`
- **Migrations do banco:** `supabase/migrations/` (47 arquivos)
- **Config Supabase:** `supabase/config.toml` (`project_id = "ohexosmvuttfjmwxjdej"`)

### Documentação existente (docs/)

- `docs/prd.md` — PRD do produto
- `docs/DESIGN.md` + `DESIGN.md` (raiz) — Design System
- `docs/01-REQUIREMENTS/`, `docs/02-DESIGN/`, `docs/08-STORIES/`, `docs/analysis/`, `docs/sql/`

---

## High Level Architecture

### Technical Summary

Aplicação **Next.js 14 App Router** full-stack, monolítica, com backend serverless (API Routes + Server Components) sobre **Supabase (PostgreSQL + Auth + RLS)**. Frontend em React 18 com shadcn/ui (Radix) + Tailwind CSS 3 + TanStack React Query. Autorização baseada em role (`admin` / `member`) reforçada por **RLS no banco** e checagens em API routes. Deploy em **Netlify** (`@netlify/plugin-nextjs`). Mensageria transacional (credenciais de acesso) via **Twilio** (WhatsApp).

### Actual Tech Stack (de package.json)

| Categoria | Tecnologia | Versão | Notas |
|-----------|------------|--------|-------|
| Runtime | Node.js | 20 (Netlify) | `netlify.toml` fixa `NODE_VERSION=20` |
| Framework | Next.js | ^14.2.21 | App Router, Server Actions (experimental) |
| Linguagem | TypeScript | ^5.8.3 | `strict: true` + flags extras (`noUnusedLocals`, `noImplicitReturns`) |
| UI Runtime | React / React DOM | ^18.3.1 | — |
| Backend/DB | Supabase (`@supabase/supabase-js`) | ^2.58.0 | PostgreSQL + Auth + RLS |
| SSR Auth | `@supabase/ssr` | ^0.5.2 | Cookies-based, Edge middleware |
| Data fetching | `@tanstack/react-query` | ^5.83.0 | `staleTime: 60s`, `retry: 1` |
| Componentes | Radix UI (`@radix-ui/*`) | várias | Base do shadcn/ui (52 primitives em `components/ui/`) |
| Estilo | Tailwind CSS | ^3.4.17 | dark mode via `class`, `tailwindcss-animate` |
| Formulários | react-hook-form + `@hookform/resolvers` | ^7.61 / ^3.10 | — |
| Validação | Zod | ^3.25.76 | Todos os schemas centralizados em `lib/` |
| Animação | framer-motion + gsap | ^11.15 / ^3.14 | Dois motores de animação coexistindo |
| Hash de senha | bcryptjs | ^3.0.3 | Salt 12, para senhas temporárias de pré-cadastro |
| Mensageria | twilio | ^5.12.0 | WhatsApp/SMS de credenciais |
| Gráficos | recharts | ^2.15.4 | Dashboards |
| Toasts | sonner + Radix toast | ^1.7.4 | Duas libs de toast coexistindo |
| Testes E2E | `@playwright/test` | ^1.58.2 | Chromium only |
| Deploy plugin | `@netlify/plugin-nextjs` | ^5.15.0 | — |
| **AIOS** | `@aios-fullstack/pro` | ^0.1.3 | Framework AIOS Pro instalado no projeto |

### Repository Structure Reality Check

- **Tipo:** Polyrepo (repo único da aplicação). Git remote: `https://github.com/fabiobrunning/confraria.git`, branch principal `main`.
- **Package Manager:** npm (`package-lock.json` presente). **Requer `--legacy-peer-deps`** para instalar (conflitos de peer dependencies — ver Gotchas).
- **Origem:** Gerado por **Lovable** (ver `README.md` e IDs de migration com UUID). O `README.md` ainda é o template genérico do Lovable e **está desatualizado**.
- **Notável:** Resíduos de um scaffold Vite conviviam com a config Next.js (ver Dívida Técnica — leftovers).

---

## Source Tree and Module Organization

### Project Structure (Actual)

```text
10.005-Confraria/
├── app/                              # Next.js App Router
│   ├── (auth)/auth/                  # Página de login (layout não autenticado)
│   ├── (protected)/                  # Todas as páginas autenticadas
│   │   ├── admin/                    # Área admin-only
│   │   │   ├── companies/  consortium/  link-company/
│   │   │   ├── events/[id]/edit  events/new  events/components/
│   │   │   ├── pending-members/  pre-registrations/  prospects/
│   │   ├── business-transactions/
│   │   ├── companies/  dashboard/  groups/[id]/draw  members/[id]  profile/
│   │   └── pre-register/
│   ├── api/                          # API Routes (backend serverless) — ver seção APIs
│   ├── actions/auth.ts               # Server Actions
│   ├── quero-conhecer/               # Landing pública p/ prospects
│   ├── rsvp/[eventId]/               # RSVP público de eventos (NÃO documentado no CLAUDE.md)
│   ├── sorteio/[groupId]/            # Página pública de sorteio (NÃO documentado no CLAUDE.md)
│   ├── layout.tsx  page.tsx  not-found.tsx
│   ├── globals.css  globals-members.css
├── components/
│   ├── ui/                           # 52 primitives shadcn/ui (Radix)
│   ├── layout/                       # PageContainer, PageHeader, EmptyState
│   ├── auth/ members/ companies/ business-transactions/ draw/
│   ├── pre-registrations/ providers/ icons/
├── hooks/                            # 11 hooks (React Query + UI state)
├── lib/                              # Lógica de negócio, clients, schemas, utils
│   ├── supabase/                     # client.ts, server.ts, types.ts
│   ├── pre-registration/             # Núcleo do sistema de pré-cadastro
│   ├── twilio/                       # Integração WhatsApp/SMS
│   ├── schemas.ts  schemas/events.ts # Validação Zod
│   ├── rate-limit.ts  api-response.ts  activity-log.ts  utils.ts  utils/phone.ts
├── supabase/
│   ├── migrations/                   # 47 migrations (+ _backup_duplicates/)
│   ├── functions/                    # Edge Functions (Deno)
│   ├── audit/                        # Scripts de auditoria SQL
│   └── config.toml
├── e2e/                              # Playwright: api / auth / landing specs
├── docs/                             # PRD, DESIGN, stories, analysis
├── skills/  squads/  .aios-core/  .aios/  .agent/  ...  # Infra AIOS Pro
├── middleware.ts  next.config.js  netlify.toml  vercel.json (⚠️ leftover)
└── index.html  tsconfig.app.json  tsconfig.node.json  eslint.config.js  (⚠️ leftovers Vite)
```

### Key Modules and Their Purpose

- **Autenticação / Autorização:** `middleware.ts` (proteção de rotas na Edge) + `lib/supabase/server.ts` (`getAuthenticatedUser()`, `createAdminClient()`) + `app/actions/auth.ts`.
- **Pré-cadastro (feature central de negócio):** `lib/pre-registration/*` + `app/api/admin/pre-registrations/*`. Admin gera pré-cadastro → senha temporária de 12 chars → hash bcrypt (salt 12) → armazenada em `pre_registration_attempts` → texto plano retornado uma vez para envio por WhatsApp → sincronizada ao Supabase Auth. Rate limit (10/h), expiração (30 dias), max tentativas (5), lockout (15 min).
- **Membros:** `app/(protected)/members/*`, `app/api/members/*`, `hooks/use-members.ts`, `components/members/`.
- **Empresas:** `app/(protected)/companies/*`, `app/api/companies/*` + junção `member_companies`.
- **Grupos / Consórcio / Sorteios:** `app/(protected)/groups/*`, `app/api/draws/*`, `app/sorteio/[groupId]`, `components/draw/`.
- **Eventos + RSVP:** `app/(protected)/admin/events/*`, `app/api/events/*`, `app/rsvp/[eventId]`, `hooks/useEvents.ts`, `lib/schemas/events.ts`. **(Sistema completo não documentado no CLAUDE.md.)**
- **Prospects / Leads:** `app/quero-conhecer` (form público), `app/api/prospects`, `app/api/admin/prospects/*`, `hooks/use-prospects.ts`.
- **Business Transactions:** `app/(protected)/business-transactions`, `app/api/business-transactions`, `hooks/use-business-transactions.ts`.
- **Dashboard:** `app/(protected)/dashboard`, `app/api/dashboard/stats`, `hooks/use-dashboard-stats.ts` (recharts).
- **Mensageria:** `lib/twilio/*`.

---

## Data Models and APIs

### Data Models

Referência aos artefatos reais em vez de duplicar:
- **Tipos gerados:** `lib/supabase/types.ts` (`Database` type)
- **Schemas de validação:** `lib/schemas.ts`, `lib/schemas/events.ts`, `lib/pre-registration/schemas.ts`
- **Schema físico:** `supabase/migrations/` (fonte da verdade do DDL)

**Tabelas principais** (conforme CLAUDE.md + migrations):

| Tabela | Propósito | Notas |
|--------|-----------|-------|
| `profiles` | Usuários (estende `auth.users`) | Soft delete (`deleted_at`); role (`admin`/`member`); endereço completo |
| `companies` | Empresas dos membros (CNPJ) | Campos extras adicionados em migrations posteriores |
| `groups` | Grupos de consórcio | Substituiu `consortium_groups` (deprecado) |
| `quotas` | Cotas / slots de membership | active / contemplated |
| `draws` | Sorteios por grupo | winner_position |
| `prospects` | Potenciais membros | ⚠️ **schema conflitante entre duas migrations** (ver Dívida Técnica) |
| `leads`, `closed_deals` | Funil comercial | migrations `20251128000002/3` |
| `pre_registration_attempts` | Senhas temporárias + segurança | rate limit, expiração, lockout |
| `activity_logs` | Trilha de auditoria | admin-only readable |
| `member_companies` | N:N profiles ↔ companies | — |
| `events` + tabelas de eventos | Eventos + confirmações RSVP | migration `20260217200000_create_events_tables.sql` |

- **RLS em todas as tabelas:** admin vê tudo, member vê apenas o próprio. **Histórico de bugs recorrentes de recursão infinita em políticas RLS de `profiles`** (ver Dívida Técnica).

### API Specifications

Sem OpenAPI/Postman. Endpoints são **API Routes do Next.js** (`app/api/**/route.ts`). Endpoints descobertos:

**Admin:** `admin/debug-links`, `admin/pending-members`, `admin/pre-registrations` (+ `[id]`, `[id]/regenerate-password`, `[id]/resend-credentials`), `admin/prospects` (+ `[id]`), `admin/reset-pending-passwords`
**Auth:** `auth/forgot-password`
**Domínio:** `business-transactions`, `companies` (+ `[id]`), `dashboard/stats`, `draws/[groupId]` (+ `execute`), `events/[id]` (+ `confirm`, `confirmations`, `export`, `validate-phone`), `members` (+ `[id]`, `[id]/generate-password`), `pre-register`, `profile`, `prospects`, `reports/member/[id]`
**Público:** `public/companies`

### API Route Pattern (padrão real observado)

1. Rate limit (`lib/rate-limit.ts` — in-memory)
2. Auth via `supabase.auth.getSession()` / `getAuthenticatedUser()`
3. Autorização admin via query em `profiles.role`
4. Validação Zod do body
5. Operação no Supabase
6. Activity logging (fire-and-forget)
7. Resposta padronizada `apiSuccess()` / `apiError()`

---

## Technical Debt and Known Issues

> Esta seção é a mais importante para quem for evoluir o sistema. Documenta a REALIDADE, não o ideal.

### Dívida Técnica Crítica

1. **Migrations de `prospects` conflitantes e destrutivas** — Existem DUAS migrations criando a tabela `prospects` com schemas divergentes:
   - `20251129000000_create_prospects_table.sql` → colunas `first_name` / `last_name` (usa `CREATE TABLE IF NOT EXISTS`)
   - `20251129120000_create_prospects_table.sql` (timestamp posterior) → faz **`DROP TABLE IF EXISTS prospects`** e recria com `full_name` + `how_found_us`
   
   A migration posterior **destrói a tabela** criada pela anterior. Rodar as migrations do zero produz o schema da segunda; qualquer código que espere `first_name/last_name` quebra. **Resolver antes de qualquer trabalho em prospects** — consolidar em uma única migration canônica.

2. **Diretório `supabase/migrations/_backup_duplicates/`** — Contém 4 migrations duplicadas (initial_schema, fix_security_issues, create_master_admin, add_pre_registered_column) com timestamps re-prefixados. Sinal de que o histórico de migrations foi manualmente reordenado. Risco de re-aplicação acidental. Auditar e remover se realmente órfão.

3. **RLS de `profiles` — recursão infinita recorrente** — Múltiplas migrations "fix" atacam o mesmo problema repetidamente:
   `fix_profiles_rls_recursion`, `fix_profiles_rls_for_admin_queries`, `fix_profiles_rls_policies`, `fix_infinite_recursion`, `fix_all_rls_circular_references`, `cleanup_duplicate_rls_policies`. Políticas RLS que consultam `profiles` de dentro de `profiles` causam recursão. **Qualquer nova policy em `profiles` deve evitar subqueries à própria tabela** (usar `auth.jwt()` / claims ou função `SECURITY DEFINER`).

4. **`vercel.json` com rewrite SPA incorreto para Next.js** — Conteúdo: `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`. É um **leftover do scaffold Vite/Lovable**. Se o projeto for deployado na **Vercel**, esse rewrite quebra todo o roteamento do App Router (redireciona tudo para um `index.html` estático inexistente no build Next). O deploy atual é Netlify, então está inerte — mas é uma armadilha. **Remover.**

### Dívida Técnica Média

5. **Rate limiting in-memory não sobrevive a serverless** — `lib/rate-limit.ts` usa um `Map` em memória de processo. Em Netlify/serverless cada invocação pode ter processo próprio e o estado reseta. **O rate limit é efetivamente inefetivo em produção.** Para enforcement real, migrar para store compartilhado (Supabase table, Upstash Redis, etc.).

6. **Activity log fire-and-forget** — `lib/activity-log.ts` não aguarda/trata falha. Perdas silenciosas de auditoria são possíveis. Aceitável para telemetria, arriscado se auditoria for requisito de compliance.

7. **Leftovers do scaffold Vite/Lovable na raiz** — `index.html`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js` coexistem com a stack Next. O lint efetivo é `next lint` (`eslint-config-next`), tornando `eslint.config.js` ambíguo. **Limpar** para reduzir confusão.

8. **Duas libs redundantes para a mesma função** — `sonner` **e** Radix `toast` (toasts); `framer-motion` **e** `gsap` (animação). Padronizar reduz bundle e carga cognitiva.

9. **`README.md` desatualizado** — Ainda é o template genérico do Lovable (fala em "publicar pelo Lovable", passos de Vite). Não reflete a stack/deploy reais. `CLAUDE.md` é a fonte confiável — mas também **desatualizado** quanto a Events/RSVP/Sorteio (ver abaixo).

10. **`CLAUDE.md` incompleto** — Não menciona os módulos de **Eventos + RSVP** (`app/rsvp`, `app/api/events/*`), **Sorteio público** (`app/sorteio`), **leads / closed_deals** nem **business-transactions**. Atualizar ao evoluir esses domínios.

### Workarounds e Gotchas

- **Instalação exige `--legacy-peer-deps`** — `netlify.toml` fixa `NPM_FLAGS=--legacy-peer-deps` e o comando de build usa `npm install --legacy-peer-deps`. Rodar `npm ci` puro localmente pode falhar. Sempre instalar com a flag.
- **Server Actions restritas a `localhost:3000`** — `next.config.js` define `experimental.serverActions.allowedOrigins: ['localhost:3000']`. **Em produção (domínio Netlify), Server Actions podem ser bloqueadas** por origem não permitida. Ao usar Server Actions em prod, incluir o domínio real nessa lista.
- **`createAdminClient()` faz bypass de RLS** — usa `SUPABASE_SERVICE_ROLE_KEY`. **Nunca** importar/expor em código client. Restrito a operações admin server-side (reset de senha, gestão de usuários).
- **Auth: `getUser()` vs `getSession()`** — middleware usa `getUser()` (valida JWT no servidor Supabase). Algumas API routes usam `getSession()` (mais barato, sem revalidação). Preferir `getUser()`/`getAuthenticatedUser()` onde a validação forte importa.
- **Padrão soft delete** — usar `deleted_at` (não DELETE físico); filtrar sempre por `deleted_at IS NULL`.
- **`export const dynamic = 'force-dynamic'`** — presente nas rotas protegidas para evitar cache estático de dados sensíveis.

---

## Integration Points and External Dependencies

### External Services

| Serviço | Propósito | Tipo | Arquivos-chave |
|---------|-----------|------|----------------|
| **Supabase** | DB (PostgreSQL) + Auth + RLS + Storage | SDK / SSR | `lib/supabase/*`, `middleware.ts`, `supabase/` |
| **Twilio** | WhatsApp/SMS de credenciais e validação de telefone | SDK REST | `lib/twilio/*`, `app/api/events/[id]/validate-phone` |
| **Netlify** | Hospedagem / build / deploy | Plataforma | `netlify.toml`, `@netlify/plugin-nextjs` |
| **Lovable** | Origem do scaffold (histórico) | — | `README.md` |

### Variáveis de Ambiente (requeridas pela app)

```text
NEXT_PUBLIC_SUPABASE_URL        # obrigatória (client + server + middleware)
NEXT_PUBLIC_SUPABASE_ANON_KEY   # obrigatória
SUPABASE_SERVICE_ROLE_KEY       # obrigatória p/ operações admin (server-only)
# Twilio (para envio de mensagens) — verificar lib/twilio/client.ts p/ nomes exatos
```

> Nota: o `.env.example` da raiz é o template genérico do **AIOS** (DeepSeek, OpenRouter, ClickUp, N8N, etc.) e **não** representa as variáveis reais da aplicação Confraria. Fonte confiável das envs da app: `CLAUDE.md` + uso em `lib/`.

### Internal Integration Points

- **Frontend ↔ Backend:** Client components chamam `/api/*` via React Query; Server Components consultam Supabase direto.
- **Middleware Edge:** roda em todas as rotas não estáticas (exceto `api`, assets) validando sessão.

---

## Development and Deployment

### Local Development Setup

```bash
# 1. Instalar (a flag é necessária)
npm install --legacy-peer-deps

# 2. Configurar .env com as 3 variáveis Supabase reais (ver acima)

# 3. Rodar
npm run dev            # localhost:3000
```

Problemas conhecidos de setup: instalação sem `--legacy-peer-deps` pode falhar; Server Actions só liberadas para `localhost:3000` por padrão.

### Build and Deployment Process

- **Build:** `npm run build` (`next build`)
- **Deploy:** **Netlify** — `command = "npm install --legacy-peer-deps && npm run build"`, `publish = ".next"`, plugin `@netlify/plugin-nextjs`, `NODE_VERSION=20`.
- **⚠️ Não usar Vercel sem antes remover `vercel.json`** (rewrite SPA quebra o roteamento — ver Dívida Técnica #4).

### Comandos

```bash
npm run dev          # dev server
npm run build        # build de produção
npm run lint         # ESLint (next lint)
npm run typecheck    # tsc --noEmit
npx playwright test  # E2E completo
npx playwright test e2e/api.spec.ts   # um arquivo
```

---

## Testing Reality

### Cobertura atual

- **E2E (Playwright):** 3 specs — `e2e/api.spec.ts`, `e2e/auth.spec.ts`, `e2e/landing.spec.ts`. Chromium apenas. Projetados para serem **resilientes a DB offline** (testes de API verificam status codes sem assumir DB; validações Zod retornam 400 independentemente do estado do DB).
- **Unit tests:** mínimos — há `app/api/admin/pre-registrations/__tests__/` (testes colocalizados da feature de pré-cadastro). Sem runner unit configurado no `package.json` (não há `jest`/`vitest` nos scripts).
- **Integração:** não há suíte dedicada.
- **QA manual:** método primário de validação.

### Rodando testes

```bash
npx playwright test                    # baseURL: PLAYWRIGHT_BASE_URL ou localhost:3000 (auto-start do dev server)
```

---

## Convenções-Chave (reais)

- **TypeScript strict** + `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch` — código não usado quebra o build.
- **Imports absolutos** via alias `@/*` (`tsconfig.json` → `paths`).
- **Idioma:** conversas com o usuário em **Português (Brasil)**; código, variáveis e commits em inglês.
- **Conventional Commits:** `feat:`, `fix:`, `docs:`, `chore:`, etc.
- **shadcn/ui:** style `default`, baseColor `slate`, CSS variables; aliases `@/components`, `@/components/ui`, `@/lib/utils`.
- **Fontes:** Inter (sans), Archive (display), Cormorant Garamond (serif); dark mode via `class`.

---

## Recomendações de Saneamento (priorizadas)

> Não são requisitos — são o débito a endereçar antes de crescer o sistema.

| Prio | Item | Ação |
|------|------|------|
| P0 | Migrations `prospects` conflitantes (#1) | Consolidar em uma migration canônica; validar schema em produção |
| P0 | RLS recursão em `profiles` (#3) | Documentar padrão seguro; auditar policies vigentes |
| P1 | `vercel.json` SPA rewrite (#4) | Remover arquivo |
| P1 | Rate limit in-memory (#5) | Migrar para store compartilhado se enforcement for requisito |
| P1 | `_backup_duplicates/` (#2) | Auditar e remover migrations órfãs |
| P2 | Leftovers Vite (#7) | Remover `index.html`, `tsconfig.app/node.json`, `eslint.config.js` |
| P2 | README/CLAUDE.md desatualizados (#9, #10) | Atualizar; documentar Events/RSVP/Sorteio |
| P3 | Libs redundantes (#8) | Padronizar toast e animação |

---

## Appendix — Comandos Úteis

```bash
# Supabase (CLI local vinculada ao project ohexosmvuttfjmwxjdej)
npx supabase migration list
npx supabase db push

# Debug
npm run typecheck     # pega a maioria dos erros antes do build
npm run lint
```

### Referências internas

- **PRD:** `docs/prd.md`
- **Design System:** `docs/DESIGN.md` / `DESIGN.md` (raiz)
- **Stories / Análise:** `docs/08-STORIES/`, `docs/analysis/`
- **Guia para agentes de IA:** `CLAUDE.md` (fonte mais confiável que o README, mas incompleto quanto a Events/RSVP/Sorteio)
```
