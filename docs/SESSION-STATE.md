# Estado do Projeto — Ponto de Continuação

> Atualizado em 2026-08-03. Este arquivo registra onde paramos para retomar o trabalho em sessões futuras. Ao concluir uma frente, atualize as seções abaixo.

## Onde estamos

- **Deploy:** produção em **https://confrariapedrabranca.com.br** (Netlify, auto-deploy no push para `main`).
- ⚠️ **`confraria.app` NÃO é este projeto.** Serve uma SPA Vite (`<div id="root">`, `/assets/index-*.js`, index.html de 461 bytes em todas as rotas) — outro app, provavelmente anterior. Verificar deploy contra `confraria.app` dá falso resultado: os assets deste projeto não estão lá e todas as rotas devolvem 200 com o mesmo HTML. Use sempre `confrariapedrabranca.com.br`.
- **Banco:** Supabase remoto = produção. **Não há banco local** — `npm run dev` e `supabase db push` batem no projeto de produção. Cuidado com fluxos destrutivos (ver aviso no `CLAUDE.md`).
- **Git:** `main` sincronizado com `origin` em `85c2a30`. Onda 1 publicada e verificada em produção (2026-08-03): `logo-confraria.png` 200/15.254 B, `hero-poster.jpg` 200/16.193 B, `motion.mp4` 404, `logo-confraria.svg` 404.

## Entregue nesta rodada (jul/2026)

1. **Renomear cotas manualmente (admin)** — coluna `quotas.name` (nullable), edição inline na tela do grupo, exibição com fallback `#quota_number` em perfil, dashboard e sorteio. Migration `20260716120000_add_quota_name.sql`.
2. **Nome da cota no sorteio** — celebração, anúncio, modo apresentação e mensagem de WhatsApp exibem o nome customizado.
3. **Sorteio em 2 passos** — "Sortear" (preview, não grava) quantas vezes quiser → "Confirmar Ganhador" (commit) contempla a cota exata. RPCs `preview_draw` / `commit_draw`, rotas `/api/draws/[groupId]/preview` e `/commit`. Ver seção "Draw (Sorteio) System" no `CLAUDE.md`.
4. **Fix de migrations de cleanup** (`20260624000001`, `20260624000002`) que travavam qualquer `db push`.
5. **Reversão de dados de teste** nos grupos reais Família 2 e Grupo 4 (sorteios de teste de jul/2026 desfeitos; estado restaurado ao pré-teste). Snapshot de segurança: `scratchpad/revert-snapshot-*.json` (sessão local, fora do git).
6. **Excluir cotas do grupo (admin).** RPC `delete_quota(quota_id)` (migration `20260717140000`): remove a cota, **renumera as restantes 1..N** (decisão do operador: sequência, sem buracos) e recalcula `total_quotas` + `asset_value` (= `monthly_value × total_quotas`) — menos parcelas e prêmio menor. Só exclui cota **ativa** (contemplada bloqueada); nunca deixa o grupo com 0 cotas. UI: botão lixeira por linha em `GroupDetailClient.tsx` com `AlertDialog` de confirmação que já mostra o novo total e o novo valor do bem. Validado (excluir #3 de 5 → renumera Delta/Echo, total 5→4, R$50→R$40).

7. **Onda 1 — Velocidade** (2026-07-29, commitada em 2026-08-03). `public/` de 11 MB → 2,3 MB (−79%): `motion.mp4` de 7,8 MB sem uso removido, `logo-confraria.svg` 415 kB → `.png` 15 kB, `Logo_icone_br.png` 391 kB → 8,5 kB, `hero-poster.jpg` novo para o LCP da landing. `matcher` do middleware restrito às rotas protegidas (rotas públicas deixam de pagar roundtrip de auth). `/companies` virou Server Component (3,65 kB → 147 B). `gsap` e `@aios-fullstack/pro` removidos. `next/dynamic` no `DrawPresentation`. Detalhes, trade-offs e o que ficou de fora: `docs/PLANO-MELHORIAS.md` §Onda 1.

## Próximo passo

**Sorteio por eliminação** — regra decidida com o operador em 2026-08-03, ainda **não implementada**.

Hoje o sorteio é **com reposição**: cada clique em "Sortear" chama `preview_draw`, que monta o bolo com *todas* as cotas ativas, e o `runPreview` (`DrawMachine.tsx:185-187`) zera o candidato anterior. A bola que saiu volta pro bolo. Isso não é a regra real do consórcio.

Regra correta (decidida):

1. Admin clica Sortear → servidor escolhe entre as ativas **menos as já sorteadas nesta rodada**
2. Sai a bola → **o admin decide na hora, bola a bola**: se o cotista está ausente, clica Sortear de novo e aquela bola não volta *nesta rodada*
3. Repete até sair alguém presente
4. Confirmar Ganhador → só aí grava e contempla

- Cota de ausente **volta a participar nos meses seguintes** — a eliminação vive na rodada, não no banco (`status` continua `active`)
- **Não se grava a sequência** — só o ganhador. `commit_draw` não muda
- Única mudança de banco: `preview_draw` passa a aceitar as cotas já sorteadas na rodada → `preview_draw(p_group_id, p_excluded_quota_ids uuid[])`

A lógica de eliminação **já existe e está desligada**: `remainingNumbers` / `drawnNumbers` / `finishDraw` / `minDraws` (`DrawMachine.tsx:90-93`) são o fluxo legado client-side, inativo desde que o `serverMode` passou a valer. A migração do sorteio para o servidor ganhou integridade e perdeu a eliminação sem querer. O trabalho é reconciliar as duas metades, não escrever do zero.

Também pendente do operador: a lista de funções novas desejadas (bloqueia só a Onda 4).

## Referências rápidas

- Tela do grupo/cotas: `app/(protected)/groups/[id]/GroupDetailClient.tsx`
- Sorteio: `app/(protected)/groups/[id]/draw/` + `components/draw/DrawMachine.tsx` / `DrawPresentation.tsx`
- RPCs do sorteio: `supabase/migrations/20260717120000_*` e `20260717130000_*`
- IDs úteis (produção): Grupo Família 2 = `99c9b2f5-643d-4be2-8df3-a0882bee5dd3` · Grupo 4 = `4f868a09-db01-4070-b34d-d7600ea24a96`
