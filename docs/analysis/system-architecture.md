# System Architecture — Confraria Pedra Branca

**Versão:** 1.0  
**Data:** 2026-06-29  
**Autora:** Aria (@architect) — Brownfield Discovery Fase 1  

---

## 1. Stack Tecnológica

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | Next.js (App Router) | 14.2.21 |
| React | React | 18.3.1 |
| Linguagem | TypeScript | 5.8.3 |
| Estilização | Tailwind CSS | 3.4.17 |
| Componentes | shadcn/ui + Radix UI | Latest |
| Animações | Framer Motion + GSAP | 11.15.0 + 3.14.2 |
| State/Data | TanStack React Query | 5.83.0 |
| Forms | React Hook Form | 7.61.1 |
| Validação | Zod | 3.25.76 |
| BaaS | Supabase (PostgreSQL + Auth + Storage) | 2.58.0 |
| Notificações | Sonner + shadcn toast (dual — dívida) | 1.7.4 |
| Toasts antigos | shadcn `use-toast.ts` | (legado) |
| Charts | Recharts | 2.15.4 |
| SMS/WhatsApp | Twilio | 5.12.0 |
| Deploy | Netlify + Vercel | Latest |
| Testes | Playwright | 1.58.2 |
| Ícones | Lucide React | 0.462.0 |

---

## 2. Mapa de Rotas (App Router)

### Rotas Públicas
| Rota | Arquivo | Propósito |
|------|---------|-----------|
| `/` | `app/page.tsx` | Home pública (VideoHero + manifesto) |
| `/quero-conhecer` | `app/quero-conhecer/page.tsx` | Formulário de interesse |
| `/rsvp/[eventId]` | `app/rsvp/[eventId]/page.tsx` | Confirmação pública de presença em eventos |
| `/sorteio/[groupId]` | `app/sorteio/[groupId]/page.tsx` | Tela fullscreen de sorteio (TV) |

### Autenticação
| Rota | Arquivo |
|------|---------|
| `/auth` | `app/(auth)/auth/page.tsx` |

### Área Protegida — Membro
| Rota | Arquivo | Padrão de UI |
|------|---------|-------------|
| `/dashboard` | `(protected)/dashboard/page.tsx` | Client component + `useEffect+fetch` ⚠️ |
| `/members` | `(protected)/members/page.tsx` | Client `useEffect+fetch` ⚠️ — sem React Query |
| `/members/[id]` | `(protected)/members/[id]/page.tsx` | Detalhe do membro |
| `/companies` | `(protected)/companies/page.tsx` | Client `useEffect+fetch` ⚠️ — sem PageContainer |
| `/groups` | `(protected)/groups/page.tsx` | Server → `GroupsPageClient` |
| `/groups/[id]` | `(protected)/groups/[id]/page.tsx` | Detalhe do grupo |
| `/groups/[id]/draw` | `(protected)/groups/[id]/draw/page.tsx` | Sorteio admin |
| `/groups/new` | `(protected)/groups/new/page.tsx` | Criar grupo |
| `/profile` | `(protected)/profile/page.tsx` | Perfil do usuário |
| `/business-transactions` | `(protected)/business-transactions/page.tsx` | Transações |
| `/pre-register` | `(protected)/pre-register/page.tsx` | Auto-cadastro de membro |

### Área Protegida — Admin
| Rota | Arquivo | Padrão de UI |
|------|---------|-------------|
| `/admin/companies` | `(protected)/admin/companies/page.tsx` | Server → `CompaniesClient` |
| `/admin/pre-registrations` | `(protected)/admin/pre-registrations/page.tsx` | Client + React Query ✅ |
| `/admin/pending-members` | `(protected)/admin/pending-members/page.tsx` | (duplicata de pre-registrations?) |
| `/admin/prospects` | `(protected)/admin/prospects/page.tsx` | Tabela de prospects |
| `/admin/events` | `(protected)/admin/events/page.tsx` | Gestão de eventos |
| `/admin/events/new` | — | Criar evento |
| `/admin/events/[id]` | — | Detalhe |
| `/admin/events/[id]/edit` | — | Editar |
| `/admin/link-company` | `(protected)/admin/link-company/page.tsx` | Vincular empresa a membro |
| `/admin/consortium` | `(protected)/admin/consortium/page.tsx` | Gestão de consórcio |

---

## 3. API Routes (30 endpoints)

| Endpoint | Método | Auth | Propósito |
|----------|--------|------|-----------|
| `/api/members` | GET | Admin | Lista todos os perfis |
| `/api/members/[id]` | GET/PUT/DELETE | Admin | CRUD membro |
| `/api/members/[id]/generate-password` | POST | Admin | Gera senha temporária |
| `/api/companies` | GET | Auth | Lista empresas (membro) |
| `/api/companies/route` | GET | Admin | Lista empresas |
| `/api/companies/[id]` | GET/PUT/DELETE | Admin | CRUD empresa |
| `/api/public/companies` | GET | Public | Empresas para home |
| `/api/admin/pre-registrations` | GET/POST | Admin | Pré-cadastros |
| `/api/admin/pre-registrations/[id]` | GET | Admin | Detalhe |
| `/api/admin/pre-registrations/[id]/resend-credentials` | POST | Admin | Reenviar |
| `/api/admin/pre-registrations/[id]/regenerate-password` | POST | Admin | Regenerar senha |
| `/api/admin/pending-members` | GET | Admin | Membros pendentes |
| `/api/admin/prospects` | GET/POST | Admin | Prospects |
| `/api/admin/prospects/[id]` | PUT/DELETE | Admin | CRUD prospect |
| `/api/admin/reset-pending-passwords` | POST | Admin | Reset em lote |
| `/api/admin/debug-links` | GET | Admin | Links de debug |
| `/api/draws/[groupId]` | GET | Admin | Histórico sorteios |
| `/api/draws/[groupId]/execute` | POST | Admin | Executar sorteio |
| `/api/events` | GET/POST | Admin | Eventos |
| `/api/events/[id]` | GET/PUT/DELETE | Mixed | Evento |
| `/api/events/[id]/confirm` | POST | Public | Confirmar presença |
| `/api/events/[id]/confirmations` | GET | Admin | Lista confirmações |
| `/api/events/[id]/export` | GET | Admin | Export CSV |
| `/api/events/[id]/validate-phone` | POST | Public | Validar telefone |
| `/api/dashboard/stats` | GET | Auth | Estatísticas |
| `/api/business-transactions` | GET | Auth | Transações |
| `/api/profile` | GET/PUT | Auth | Perfil próprio |
| `/api/pre-register` | POST | Public | Auto-cadastro |
| `/api/auth/forgot-password` | POST | Public | Reset senha |
| `/api/reports/member/[id]` | GET | Admin | Relatório membro |

---

## 4. Padrões Arquiteturais

### Server/Client Split
```
groups/page.tsx (Server — fetch inicial)
  └── GroupsPageClient.tsx (Client — interatividade)

admin/companies/page.tsx (Server — fetch inicial)
  └── CompaniesClient.tsx (Client — CRUD)

admin/pre-registrations/page.tsx (Client — React Query)
```

### Dois padrões de data fetching coexistentes (DÍVIDA TÉCNICA ALTA)

| Padrão | Onde | Problema |
|--------|------|---------|
| `useEffect + fetch()` | `members/page.tsx`, `companies/page.tsx`, `dashboard/page.tsx` | Sem cache, sem retry, sem invalidação declarativa |
| TanStack React Query | `pre-registrations`, `events`, `groups` | Padrão correto — moderno |

### Dois sistemas de toast coexistentes (DÍVIDA TÉCNICA MÉDIA)

| Toast | Onde |
|-------|------|
| `use-toast.ts` (shadcn) | Members, Companies (legado) |
| Sonner | Pre-registrations, hooks novos |

### Componentes Layout Existentes (corretos)
- `PageContainer` — wrapper com `p-4 sm:p-6`, `max-w-6xl`, `mx-auto`
- `PageHeader` — título + descrição + ação
- `EmptyState` — card com ícone + mensagem + CTA

---

## 5. Inconsistências Identificadas

### 5.1 Data fetching inconsistente
`members/page.tsx` e `companies/page.tsx` usam `useEffect + fetch()` enquanto todas as outras áreas novas usam React Query. Isso cria inconsistência de UX (sem loading states padronizados, sem cache, sem retry automático).

### 5.2 Rota duplicada: pre-registrations vs pending-members
Existem dois endpoints e duas páginas cobrindo o mesmo domínio:
- `/admin/pre-registrations` + `/api/admin/pre-registrations`
- `/admin/pending-members` + `/api/admin/pending-members`

São a mesma coisa com nomes diferentes. Dívida de refatoração.

### 5.3 Empresas: duas rotas sem unificação
- `/companies` (membro — read-only, sem `PageContainer`)
- `/admin/companies` (admin — CRUD)

O membro vê uma página sem o padrão de layout. O admin vê outra. Deveriam ser a mesma rota com permissões condicionais.

### 5.4 Sidebar não reflete realidade
O sidebar lista "Pré-Cadastros" como item separado, mas a intenção arquitetural era integrar esse fluxo dentro de "Membros". Item órfão.

### 5.5 Nomenclatura de hooks
- Padrão novo: `use-kebab-case.ts` (use-admin.ts, use-toast.ts)
- Padrão antigo: `useEvents.ts`, `usePreRegistrations.ts`

---

## 6. Dívidas Técnicas Arquiteturais

| Dívida | Severidade | Esforço |
|--------|-----------|---------|
| Members e Companies usam `useEffect+fetch` em vez de React Query | Alta | M |
| Dois sistemas de toast (Sonner + use-toast) | Média | P |
| Rota `/admin/pending-members` duplica `/admin/pre-registrations` | Média | P |
| `/companies` (membro) sem `PageContainer` | Média | P |
| Sidebar item "Pré-Cadastros" separado de "Membros" | Baixa | P |
| Hooks com nomenclatura mista (camelCase vs kebab-case) | Baixa | M |
| Ausência de testes unitários | Alta | G |
| Dashboard page.tsx usando padrão antigo de fetch | Alta | M |
