# Relatório Executivo — Dívida Técnica
## Confraria Pedra Branca

**Data:** 29 de junho de 2026  
**Elaborado por:** Equipe de Análise AIOX (Brownfield Discovery)  
**Status:** FINAL  

---

## Resumo em 3 Linhas

O sistema funciona. O sorteio, o pré-cadastro e os eventos estão funcionando bem. O problema é que **as três telas mais usadas por Fabio todo dia** (Membros, Empresas e Grupos) foram construídas com padrões antigos e ainda não receberam as melhorias visuais e funcionais que foram definidas no Design System v2.0 de junho de 2026. Isso cria trabalho manual desnecessário, fluxos fragmentados e uma experiência inconsistente para os membros.

---

## O que está funcionando bem

| O que | Por que importa |
|-------|----------------|
| Sorteio (`/sorteio/[groupId]`) | Design premium, animações gold, funciona na TV |
| Home pública (`/`) | VideoHero, identidade visual Confraria aplicada |
| Pré-cadastros admin | React Query, busca, botão WhatsApp inline — tela moderna |
| Eventos | CRUD completo, RSVP público, export CSV, Twilio integrado |
| Banco de dados | 49 migrations organizadas, RLS ativo, soft-delete em profiles |

---

## Os 3 problemas que mais custam tempo hoje

### Problema 1 — Membros: Fabio usa 2 telas para 1 tarefa

Toda vez que um novo membro precisa ser gerenciado:
- Abrir `/members` para ver o membro
- Ir para `/admin/pre-registrations` para enviar as credenciais via WhatsApp
- Voltar para `/members` para confirmar

Isso é fricção operacional toda semana, para cada novo membro. O fluxo deveria acontecer em uma única tela.

**Além disso:** a tela de Membros usa código antigo (`useEffect + fetch`) — cada vez que Fabio navega para a tela, o sistema refaz todo o carregamento do zero, sem cache.

---

### Problema 2 — Membro não consegue cadastrar sua empresa

Um membro que quer cadastrar sua empresa na Confraria não consegue fazer isso sozinho. Ele precisa pedir ao admin. O admin precisa abrir `/admin/companies`, criar a empresa, e vincular manualmente via `/admin/link-company`.

O objetivo da Confraria é promover negócios entre membros. Um membro que não consegue cadastrar sua própria empresa sem ajuda do admin é o oposto disso.

---

### Problema 3 — Membro clica no grupo e não vai a lugar nenhum

Na tela `/groups`, o membro vê os grupos do consórcio. Se ele clicar num card de grupo, nada acontece — o link aponta para `#`. O membro não consegue ver suas cotas, seu histórico de sorteios, ou sua posição no grupo.

---

## Estado Visual do Sistema

| Tela | Aplicou Design System v2.0? |
|------|-----------------------------|
| Home pública | ✅ Sim |
| Sorteio | ✅ Sim |
| Pré-cadastros admin | ✅ Sim |
| Membros | ❌ Não |
| Empresas (membro) | ❌ Não |
| Grupos | ⚠️ Parcialmente |
| Dashboard | ⚠️ Parcialmente |
| Login | ⚠️ Provavelmente não |

**O Design System v2.0** (fundo escuro `#0c0a09`, dourado `#bda970`, fontes Archive/Cormorant) foi definido em junho de 2026. As telas acima precisam ser atualizadas.

---

## Dívida de Banco de Dados

| Problema | Risco | O que fazer |
|----------|-------|-------------|
| Schema legado não removido | Médio | Fabio executa audit SQL → aplicar migrations de junho |
| Tabela `members` pode duplicar `profiles` | Alto | Verificar dados em produção antes de decidir |
| N+1 query na página de grupos | Alto (performance) | Fix em 1 hora de código |
| RLS inconsistente (metade usa função, metade subquery) | Médio | Padronizar — não urgente |

---

## Roadmap Recomendado

### Semana 1 — Quick Wins (1-2 dias de desenvolvimento)
1. Fix N+1 na query de grupos (performance imediata)
2. Remover "Pré-Cadastros" como item separado do sidebar (integrar em Membros)
3. Padronizar toasts: Sonner em todas as telas

### Semanas 2-3 — As 3 telas mais importantes (4-6 dias)
1. **Membros:** Integrar pré-cadastros + migrar para React Query + DS v2.0
2. **Empresas:** Membro consegue cadastrar sua própria empresa + DS v2.0
3. **Grupos:** Membro acessa detalhes do seu grupo + cotas

### Semana 4+ — Banco e polimento
1. Fabio roda audit SQL → aplicar migrations de limpeza
2. Verificar tabela `members` vs `profiles`
3. Login visual premium

---

## Impacto Estimado por Área

| Melhoria | Impacto operacional |
|----------|---------------------|
| Membros unificado | -30 min/semana de trabalho manual do admin |
| Empresas self-service | Zero pedidos manuais de cadastro de empresa |
| Grupos com detalhe para membro | Membros mais engajados, menos perguntas para admin |
| N+1 fix | Carregamento de grupos 10x mais rápido com escala |

---

## Próximo Passo Imediato

Converter este relatório em um Epic com stories implementáveis e começar pelo **Story 3.1: Fix N+1 em grupos** — risco zero, benefício imediato, pode ser feito hoje.

Ver: `docs/08-STORIES/EPIC-3-BROWNFIELD-IMPROVEMENTS.md`
