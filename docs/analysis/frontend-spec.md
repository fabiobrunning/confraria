# Frontend Spec — UX Analysis — Confraria Pedra Branca

**Versão:** 1.0  
**Data:** 2026-06-29  
**Autora:** Uma (@ux-design-expert) — Brownfield Discovery Fase 3  
**Referência de design:** `docs/DESIGN.md` v2.0  

---

## 1. Estado da Aplicação do Design System v2.0

O DESIGN.md v2.0 foi definido em 21/jun/2026. Análise de aderência por área:

| Área | Aderência DS v2.0 | Situação |
|------|------------------|----------|
| Home pública (`/`) | ✅ Alta | Reconstruída com VideoHero, tokens gold |
| Tela de sorteio (`/sorteio`) | ✅ Alta | DrawMachine com gold/primary, animate-gold-pulse |
| Admin pré-cadastros | ✅ Média | PageContainer + table — falta polish tipográfico |
| Dashboard | ⚠️ Parcial | Server component — mistura de estilos antigos |
| **Membros** | ❌ Baixa | `useEffect+fetch`, sem PageContainer no root, sem React Query |
| **Empresas (membro `/companies`)** | ❌ Nula | Sem PageContainer, sem PageHeader, `useEffect+fetch`, cards com `hover:shadow-lg` genérico |
| **Grupos** | ⚠️ Parcial | GroupsPageClient usa PageContainer/PageHeader mas cards são estilo genérico — sem tokens gold |
| Admin companies | ⚠️ Parcial | Server component + CompaniesClient, mas sem full DS v2.0 |

---

## 2. Análise por Área

### 2.1 Home Pública (`/`)
**Status:** ✅ Reconstruída (29/jun/2026)
- VideoHero com motion.mp4
- Fontes corretas (Archive, Cormorant Garamond, Georama)
- Tokens gold aplicados
- Menu card e botão animado

**Gap remanescente:** Nenhum crítico.

---

### 2.2 Login (`/auth`)
**Status:** ⚠️ Não auditado nesta sessão
- Provavelmente ainda no estilo antigo (login card simples)
- DESIGN.md v2.0 especifica login premium com blob dourado

**Gap:** Login visual não reflete o padrão premium do clube.

---

### 2.3 Membros (`/members`)
**Status:** ❌ Problema grave — o arquivo mais desatualizado

**Problemas identificados:**
1. **`useEffect + fetch()`** — sem cache, sem retry, lista repopulada a cada navegação
2. **`use-toast` (legado)** em vez de Sonner
3. **Cards de membro sem design system:** `className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg gap-4"` — `border rounded-lg` sem tokens de design
4. **Pré-cadastros SEPARADOS** — o admin precisa abrir outra tela (`/admin/pre-registrations`) para gerenciar membros pendentes. Fluxo fragmentado.
5. **Badge `variant="warning"` para pré-cadastro** — cor amarela hardcoded `bg-yellow-500/10 border-yellow-500/50` no botão de senha temporária — fora do DS
6. **Formulário de edição em Dialog** — 15+ campos num Dialog vertical é UX pobre para mobile
7. Sem busca por grupo ou status de pré-cadastro
8. Sem contagem de membros ativos vs pendentes no header

**Impacto:** Fabio usa essa tela toda semana para gerenciar 39+ membros. É a tela mais usada e a mais problemática.

---

### 2.4 Empresas — Membro (`/companies`)
**Status:** ❌ Tela mais fora do design system

**Problemas identificados:**
1. **Sem `PageContainer` nem `PageHeader`** — `<div className="p-4 sm:p-6 space-y-6">` diretamente
2. **`useEffect + fetch()` + `use-toast` legado**
3. **Cards com `hover:shadow-lg transition-shadow`** — sem tokens, sem estilo premium
4. `<h1 className="text-2xl sm:text-3xl font-bold">` — sem `font-display`, sem gold
5. Sem busca, sem filtros
6. Badge de membro com `variant="outline"` genérico
7. **Dois endpoints de empresas** (`/api/companies` e `/api/public/companies`) causam confusão — qual usar quando?

**Impacto:** Membro que acessa `/companies` vê uma lista fora do visual do clube — experiência inconsistente com a home premium.

---

### 2.5 Empresas — Admin (`/admin/companies`)
**Status:** ⚠️ Parcialmente melhor que a versão de membro

**O que está correto:**
- Server component com fetch inicial
- `CompaniesClient.tsx` recebe dados prontos
- `CompanyCard.tsx` existe como componente separado

**Problemas:**
1. `app/(protected)/admin/companies/page.tsx` usa `<div className="p-4 sm:p-6">` sem `PageContainer`
2. O `CompaniesClient.tsx` não foi verificado em detalhes — provável ausência de tokens gold
3. `CreateCompanyModal` existe — mas o formulário de cadastro de empresa (FR do PRD antigo) não é acessível por membros, só admins

**Gap crítico:** Um membro não consegue cadastrar sua própria empresa. Existe `/admin/link-company` para o admin vincular, mas não há fluxo self-service para o membro.

---

### 2.6 Grupos (`/groups`)
**Status:** ⚠️ Estrutura correta, visual desatualizado

**O que está correto:**
- Server component → `GroupsPageClient` (padrão correto)
- `PageContainer` + `PageHeader` + `SearchBar` ✅
- `EmptyState` ✅

**Problemas:**
1. `GroupCard` usa `className="hover:shadow-lg transition-shadow cursor-pointer h-full"` — sem tokens gold no hover
2. `Badge variant="outline" className="bg-success/10"` — `bg-success/10` é CSS var não definida no DS v2.0 (pode quebrar)
3. **Membro não vê detalhes do grupo:** `<Link href={isAdmin ? '/groups/${group.id}' : '#'}>` — para membro, o card é um link para `#` (sem ação). UX confusa.
4. N+1 query no server component (issue de performance)
5. Sem informação do membro no card (quantas cotas ele tem naquele grupo)

---

### 2.7 Pré-Cadastros Admin (`/admin/pre-registrations`)
**Status:** ✅ A melhor tela do sistema

**O que está correto:**
- React Query ✅
- Sonner ✅
- `PageContainer` + `PageHeader` ✅
- Botão WhatsApp inline ✅
- Busca por nome, telefone e grupo ✅
- Badge de status com tokens gold (`border-primary/40`, `text-primary/80`) ✅

**Gap remanescente:**
- Ainda é uma tela SEPARADA da tela de Membros — fluxo fragmentado para o admin
- Contagem mostra `pagination.total` mas inclui todos os status, não só pendentes

---

### 2.8 Tela de Sorteio (`/sorteio/[groupId]`)
**Status:** ✅ Boa aplicação do DS v2.0

- DrawMachine com tokens gold/primary ✅
- Celebration overlay com Trophy + Sparkles ✅
- animate-gold-pulse ✅
- animate-winner-reveal ✅

---

## 3. Problemas Críticos de UX por Fluxo

### Fluxo: Admin gerencia ciclo de vida de um membro
```
Admin quer gerenciar João (pré-cadastro):
1. Abre /members → vê João como "Pré-Cadastro" ⚠️
2. Para enviar WhatsApp → vai para /admin/pre-registrations (outra tela)
3. Encontra João novamente → envia WhatsApp
4. João acessa e completa cadastro
5. Admin volta para /members — não há confirmação visual de que João completou
```
**Problema:** 2 telas para 1 fluxo. Altíssima fricção operacional.

### Fluxo: Membro cadastra empresa
```
Membro quer cadastrar sua empresa:
1. Abre sidebar → não existe opção "Minha Empresa" 
2. Vai para /companies → vê empresas mas sem botão "Cadastrar"
3. Não consegue. Precisa pedir ao admin.
```
**Problema:** Membro não tem autonomia para cadastrar sua própria empresa. Tudo passa pelo admin.

### Fluxo: Membro vê seu grupo
```
Membro clica em um grupo em /groups:
1. Card tem href="#" — não vai a lugar nenhum
2. Não vê suas cotas, posição no sorteio, histórico
```
**Problema:** Área do membro em grupos é inútil do ponto de vista de self-service.

---

## 4. Ausências de Estado

| Área | Loading state | Empty state | Error state |
|------|--------------|-------------|-------------|
| Membros | Spinner genérico | EmptyState ✅ | Toast apenas |
| Empresas (membro) | Spinner genérico | Card básico | Toast apenas |
| Grupos | Server-side | EmptyState ✅ | Não visível |
| Dashboard | ? | ? | ? |

---

## 5. Priorização por Impacto

| # | Área | Impacto | Esforço |
|---|------|---------|---------|
| 1 | Membros — integrar pré-cadastros + React Query | Alto | M |
| 2 | Empresas (membro) — aplicar DS v2.0 + self-service | Alto | M |
| 3 | Grupos — membro ver suas cotas + remover href="#" | Alto | M |
| 4 | Admin companies — aplicar PageContainer + DS v2.0 | Médio | P |
| 5 | Login — visual premium (blob dourado) | Médio | P |
| 6 | Dashboard — migrar para React Query | Médio | M |
