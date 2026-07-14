# Technical Debt Assessment — Confraria Pedra Branca

**Versão:** 1.0  
**Data:** 2026-06-29  
**Autora:** Aria (@architect) — Brownfield Discovery Fase 8  
**Classificação:** DOCUMENTO FINAL  

---

## 1. Resumo Executivo

O sistema Confraria Pedra Branca é funcional e cobre os casos de uso essenciais: gestão de grupos, sorteios, pré-cadastro de membros e eventos. A home pública e a tela de sorteio estão com o design system v2.0 aplicado corretamente.

O problema é que **três das quatro telas mais usadas pelo admin e pelos membros estão defasadas**: Membros, Empresas e Grupos. Elas usam padrões antigos de código (`useEffect + fetch`), não seguem o design system v2.0, e criam fluxos fragmentados que forçam o admin a navegar entre múltiplas telas para realizar tarefas simples.

Há também uma dívida de banco de dados pendente (tabela `members` potencialmente duplicada com `profiles`, schema legado não removido) que cria risco de inconsistência de dados.

---

## 2. Estado Atual por Área

| Área | Design System v2.0 | Padrão de código | UX Funcional | Nota geral |
|------|-------------------|-----------------|-------------|-----------|
| Home pública | ✅ | ✅ | ✅ | Boa |
| Tela de sorteio | ✅ | ✅ | ✅ | Boa |
| Admin pré-cadastros | ✅ | ✅ React Query | ✅ | Boa |
| Grupos | ⚠️ Parcial | ✅ Server+Client | ⚠️ Membro sem acesso | Regular |
| Dashboard | ⚠️ | ❌ useEffect+fetch | ⚠️ | Regular |
| Admin companies | ⚠️ | ✅ Server+Client | ⚠️ | Regular |
| **Membros** | ❌ | ❌ useEffect+fetch | ❌ Fragmentado | Ruim |
| **Empresas (membro)** | ❌ | ❌ useEffect+fetch | ❌ Sem self-service | Ruim |

---

## 3. Matriz Completa de Dívidas Técnicas

### Severidade ALTA

| ID | Dívida | Área | Impacto | Esforço |
|----|--------|------|---------|---------|
| DT-001 | `members/page.tsx` usa `useEffect+fetch` + `use-toast` legado | Membros | Alto — sem cache, sem retry, UX lenta | M |
| DT-002 | Pré-cadastros e Membros são telas separadas — fluxo fragmentado | Membros + Admin | Alto — Fabio usa 2 telas para 1 tarefa | M |
| DT-003 | `/companies` (membro) sem PageContainer, sem DS v2.0, sem self-service | Empresas | Alto — membro não consegue cadastrar empresa | M |
| DT-004 | N+1 query em `groups/page.tsx` (1 query por grupo para buscar cotas) | Grupos/DB | Alto — performance degrada com mais grupos | P |
| DT-005 | Tabela `members` potencialmente duplica `profiles` — inconsistência de dados | DB | Alto — risco de dados divergentes | G |
| DT-006 | Migration de limpeza de schema legado pendente (Story 2.2 bloqueada) | DB | Alto — schema sujo, risco de queries erradas | M |
| DT-007 | Ausência de testes unitários | Geral | Alto — regressões não detectadas | G |

### Severidade MÉDIA

| ID | Dívida | Área | Impacto | Esforço |
|----|--------|------|---------|---------|
| DT-008 | `companies/page.tsx` usa `useEffect+fetch` + sem React Query | Empresas | Médio — sem cache | P |
| DT-009 | Dois sistemas de toast (Sonner + use-toast) | Geral | Médio — inconsistência de UX | P |
| DT-010 | Membro vê grupo mas card vai para `href="#"` — UX inútil | Grupos | Médio — membro não acessa detalhes | M |
| DT-011 | GroupCard sem tokens gold (hover:shadow-lg genérico) | Grupos | Médio — visual inconsistente com DS v2.0 | P |
| DT-012 | `/admin/pending-members` duplica `/admin/pre-registrations` | Admin | Médio — confusão de rota | P |
| DT-013 | RLS inconsistente (subquery inline vs `is_admin()`) | DB | Médio — performance e segurança | M |
| DT-014 | `dashboard/page.tsx` usando padrão antigo | Dashboard | Médio — sem React Query | M |
| DT-015 | Login sem visual premium (blob dourado do DS v2.0) | Auth | Médio — primeira impressão ruim | P |

### Severidade BAIXA

| ID | Dívida | Área | Impacto | Esforço |
|----|--------|------|---------|---------|
| DT-016 | Sidebar tem "Pré-Cadastros" como item separado | Nav | Baixo | P |
| DT-017 | Nomenclatura de hooks mista (camelCase vs kebab-case) | Código | Baixo | P |
| DT-018 | Função `handle_updated_at()` duplicada no DB | DB | Baixo | P |
| DT-019 | `full_name DEFAULT ''` em profiles — perfis sem nome | DB | Baixo | P |
| DT-020 | `_backup_duplicates` dentro de migrations | DB | Baixo — confusão | P |

---

## 4. Top 10 Problemas Priorizados

### #1 — Membros: tela fragmentada + código antigo (DT-001, DT-002)
**Impacto:** Fabio abre duas telas toda semana para gerenciar o mesmo ciclo de vida de um membro.  
**Fix:** Integrar pré-cadastros na tela de Membros com filtro de status + React Query.

### #2 — Empresas: membro não consegue cadastrar sua empresa (DT-003)
**Impacto:** Todo cadastro de empresa passa pelo admin. Gargalo operacional.  
**Fix:** Adicionar fluxo self-service em `/companies` para o membro criar/editar sua empresa.

### #3 — Grupos: membro sem acesso útil (DT-010)
**Impacto:** O card do grupo para o membro vai para `#`. Área de membro inútil.  
**Fix:** Criar view de detalhe do grupo para membros (cotas próprias, histórico de sorteios).

### #4 — N+1 em grupos (DT-004)
**Impacto:** Com 10 grupos, são 11 queries para renderizar a página.  
**Fix:** Substituir `Promise.all` de queries individuais por um único JOIN.

### #5 — Schema legado pendente (DT-006)
**Impacto:** Banco com tabelas/colunas obsoletas aumenta risco de queries erradas.  
**Fix:** Fabio executa audit SQL → aplicar migrations 20260624.

### #6 — Tabela `members` vs `profiles` (DT-005)
**Impacto:** Se as duas tabelas divergem, dados de membros podem estar inconsistentes.  
**Fix:** Auditoria de dados → decidir se `members` pode ser deprecada.

### #7 — Design System v2.0 em Empresas e Dashboard (DT-008, DT-014)
**Impacto:** Visual inconsistente nas telas mais usadas.  
**Fix:** Migrar para `PageContainer`, `PageHeader`, tokens gold.

### #8 — Dois sistemas de toast (DT-009)
**Impacto:** UX inconsistente — alguns toasts aparecem embaixo, outros no topo.  
**Fix:** Padronizar tudo em Sonner.

### #9 — RLS inconsistente (DT-013)
**Impacto:** Performance e segurança em risco nas tabelas antigas.  
**Fix:** Substituir subqueries inline por `is_admin()` em todas as policies.

### #10 — Login sem DS v2.0 (DT-015)
**Impacto:** Primeira experiência do membro não reflete o padrão premium do clube.  
**Fix:** Aplicar blob dourado, fundo dark, form focado conforme DESIGN.md.

---

## 5. Mapa de Dependências

```
DT-006 (schema legado) ← precisa ser resolvido antes de → DT-005 (tabela members)
DT-001 + DT-002 (membros) → são a base para qualquer melhoria de UX de membros
DT-003 (empresas) → independente, pode rodar em paralelo com DT-001
DT-004 (N+1 grupos) → independente, quick win de performance
DT-009 (toast) → depende de DT-001 e DT-008 (migrar código antigo)
```

---

## 6. Roadmap de Implementação

### Fase A — Fundação e Quick Wins (1-2 dias)
- DT-004: Fix N+1 em grupos (1 query com JOIN)
- DT-016: Remover "Pré-Cadastros" do sidebar
- DT-012: Remover/redirecionar `/admin/pending-members`
- DT-018: Remover função DB duplicada

### Fase B — Membros e Empresas (3-5 dias)
- DT-001 + DT-002: Membros unificado com pré-cadastros + React Query
- DT-003: Empresas — DS v2.0 + self-service para membro
- DT-009: Padronizar todos os toasts para Sonner

### Fase C — Grupos e Design (2-3 dias)
- DT-010: Membro vê detalhes do grupo (cotas próprias)
- DT-011: GroupCard com tokens gold
- DT-015: Login premium DS v2.0

### Fase D — Banco de Dados (depende de Fabio)
- DT-006: Fabio executa audit SQL → aplicar migrations
- DT-005: Auditoria tabela `members`
- DT-013: Padronizar RLS para `is_admin()`

---

## 7. Riscos de Não Agir

| Risco | Consequência |
|-------|-------------|
| DT-001 permanecer | Fabio continua usando 2 telas para 1 tarefa — 30+ min/semana perdidos |
| DT-003 permanecer | Cada membro que quer cadastrar empresa gera uma solicitação manual para o admin |
| DT-004 permanecer | Performance de /groups degrada linearmente com o crescimento de grupos |
| DT-005+006 permanecer | Risco crescente de inconsistência de dados entre `members` e `profiles` |
| DT-009 permanecer | UX fragmentada — membros confusos com notificações em lugares diferentes |
