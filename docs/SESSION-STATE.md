# Estado do Projeto — Ponto de Continuação

> Atualizado em 2026-07-17. Este arquivo registra onde paramos para retomar o trabalho em sessões futuras. Ao concluir uma frente, atualize as seções abaixo.

## Onde estamos

- **Deploy:** produção em https://confraria.app (Netlify, auto-deploy no push para `main`). Branch de trabalho = `main`.
- **Banco:** Supabase remoto = produção. **Não há banco local** — `npm run dev` e `supabase db push` batem no projeto de produção. Cuidado com fluxos destrutivos (ver aviso no `CLAUDE.md`).
- **Git:** tudo commitado e publicado em `origin` (`github.com/fabiobrunning/confraria`).

## Entregue nesta rodada (jul/2026)

1. **Renomear cotas manualmente (admin)** — coluna `quotas.name` (nullable), edição inline na tela do grupo, exibição com fallback `#quota_number` em perfil, dashboard e sorteio. Migration `20260716120000_add_quota_name.sql`.
2. **Nome da cota no sorteio** — celebração, anúncio, modo apresentação e mensagem de WhatsApp exibem o nome customizado.
3. **Sorteio em 2 passos** — "Sortear" (preview, não grava) quantas vezes quiser → "Confirmar Ganhador" (commit) contempla a cota exata. RPCs `preview_draw` / `commit_draw`, rotas `/api/draws/[groupId]/preview` e `/commit`. Ver seção "Draw (Sorteio) System" no `CLAUDE.md`.
4. **Fix de migrations de cleanup** (`20260624000001`, `20260624000002`) que travavam qualquer `db push`.
5. **Reversão de dados de teste** nos grupos reais Família 2 e Grupo 4 (sorteios de teste de jul/2026 desfeitos; estado restaurado ao pré-teste). Snapshot de segurança: `scratchpad/revert-snapshot-*.json` (sessão local, fora do git).
6. **Excluir cotas do grupo (admin).** RPC `delete_quota(quota_id)` (migration `20260717140000`): remove a cota, **renumera as restantes 1..N** (decisão do operador: sequência, sem buracos) e recalcula `total_quotas` + `asset_value` (= `monthly_value × total_quotas`) — menos parcelas e prêmio menor. Só exclui cota **ativa** (contemplada bloqueada); nunca deixa o grupo com 0 cotas. UI: botão lixeira por linha em `GroupDetailClient.tsx` com `AlertDialog` de confirmação que já mostra o novo total e o novo valor do bem. Validado (excluir #3 de 5 → renumera Delta/Echo, total 5→4, R$50→R$40).

## Próximo passo

Nada pendente definido. Ao retomar, alinhar a próxima frente com o operador.

Ideias possíveis (não solicitadas ainda): editar `quota_number` manualmente / reordenar cotas; adicionar cotas a um grupo existente (hoje só via "Criar cotas" quando vazio); histórico de sorteios por grupo.

## Referências rápidas

- Tela do grupo/cotas: `app/(protected)/groups/[id]/GroupDetailClient.tsx`
- Sorteio: `app/(protected)/groups/[id]/draw/` + `components/draw/DrawMachine.tsx` / `DrawPresentation.tsx`
- RPCs do sorteio: `supabase/migrations/20260717120000_*` e `20260717130000_*`
- IDs úteis (produção): Grupo Família 2 = `99c9b2f5-643d-4be2-8df3-a0882bee5dd3` · Grupo 4 = `4f868a09-db01-4070-b34d-d7600ea24a96`
