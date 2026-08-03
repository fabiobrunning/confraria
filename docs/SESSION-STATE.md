# Estado do Projeto — Ponto de Continuação

> Atualizado em 2026-08-03. Este arquivo registra onde paramos para retomar o trabalho em sessões futuras. Ao concluir uma frente, atualize as seções abaixo.

## Onde estamos

- **Deploy:** produção em **https://confrariapedrabranca.com.br** (Netlify, auto-deploy no push para `main`).
- ⚠️ **`confraria.app` NÃO é este projeto.** Serve uma SPA Vite (`<div id="root">`, `/assets/index-*.js`, index.html de 461 bytes em todas as rotas) — outro app, provavelmente anterior. Verificar deploy contra `confraria.app` dá falso resultado: os assets deste projeto não estão lá e todas as rotas devolvem 200 com o mesmo HTML. Use sempre `confrariapedrabranca.com.br`.
- **Banco:** Supabase remoto = produção. **Não há banco local** — `npm run dev` e `supabase db push` batem no projeto de produção. Cuidado com fluxos destrutivos (ver aviso no `CLAUDE.md`).
- **Git:** `main` sincronizado com `origin` em `6a8136e`. Onda 1 publicada e verificada em produção (2026-08-03): `logo-confraria.png` 200/15.254 B, `hero-poster.jpg` 200/16.193 B, `motion.mp4` 404, `logo-confraria.svg` 404.
- **Sorteio por eliminação publicado e verificado em produção (2026-08-03).** Migration `20260803120000` aplicada no Supabase remoto antes do push (backward-compatible, sem janela de quebra). Bundle da rota de sorteio conferido byte a byte: `/_next/static/chunks/2100.3445d59450d1f525.js` md5 `acfc28b2…` idêntico ao build local, `application/javascript`, 6.817 B — e um chunk inexistente devolve 404, então o 200 não é fallback.

## Entregue nesta rodada (jul–ago/2026)

1. **Renomear cotas manualmente (admin)** — coluna `quotas.name` (nullable), edição inline na tela do grupo, exibição com fallback `#quota_number` em perfil, dashboard e sorteio. Migration `20260716120000_add_quota_name.sql`.
2. **Nome da cota no sorteio** — celebração, anúncio, modo apresentação e mensagem de WhatsApp exibem o nome customizado.
3. **Sorteio em 2 passos** — "Sortear" (preview, não grava) quantas vezes quiser → "Confirmar Ganhador" (commit) contempla a cota exata. RPCs `preview_draw` / `commit_draw`, rotas `/api/draws/[groupId]/preview` e `/commit`. Ver seção "Draw (Sorteio) System" no `CLAUDE.md`.
4. **Fix de migrations de cleanup** (`20260624000001`, `20260624000002`) que travavam qualquer `db push`.
5. **Reversão de dados de teste** nos grupos reais Família 2 e Grupo 4 (sorteios de teste de jul/2026 desfeitos; estado restaurado ao pré-teste). Snapshot de segurança: `scratchpad/revert-snapshot-*.json` (sessão local, fora do git).
6. **Excluir cotas do grupo (admin).** RPC `delete_quota(quota_id)` (migration `20260717140000`): remove a cota, **renumera as restantes 1..N** (decisão do operador: sequência, sem buracos) e recalcula `total_quotas` + `asset_value` (= `monthly_value × total_quotas`) — menos parcelas e prêmio menor. Só exclui cota **ativa** (contemplada bloqueada); nunca deixa o grupo com 0 cotas. UI: botão lixeira por linha em `GroupDetailClient.tsx` com `AlertDialog` de confirmação que já mostra o novo total e o novo valor do bem. Validado (excluir #3 de 5 → renumera Delta/Echo, total 5→4, R$50→R$40).

7. **Onda 1 — Velocidade** (2026-07-29, commitada em 2026-08-03). `public/` de 11 MB → 2,3 MB (−79%): `motion.mp4` de 7,8 MB sem uso removido, `logo-confraria.svg` 415 kB → `.png` 15 kB, `Logo_icone_br.png` 391 kB → 8,5 kB, `hero-poster.jpg` novo para o LCP da landing. `matcher` do middleware restrito às rotas protegidas (rotas públicas deixam de pagar roundtrip de auth). `/companies` virou Server Component (3,65 kB → 147 B). `gsap` e `@aios-fullstack/pro` removidos. `next/dynamic` no `DrawPresentation`. Detalhes, trade-offs e o que ficou de fora: `docs/PLANO-MELHORIAS.md` §Onda 1.

8. **Sorteio por eliminação** (commit `6a8136e`, publicado em 2026-08-03). O sorteio era **com reposição** — `preview_draw` remontava o bolo com todas as ativas a cada clique e a bola que saiu voltava. Agora:

   1. Admin clica Sortear → servidor escolhe entre as ativas **menos as já sorteadas nesta rodada**
   2. Sai a bola → **o admin decide na hora, bola a bola**: se o cotista está ausente, sorteia de novo e aquela bola não volta *nesta rodada*
   3. Repete até sair alguém presente
   4. Confirmar Ganhador → só aí grava e contempla

   - Cota de ausente **volta a participar nos meses seguintes** — a eliminação vive na rodada, não no banco (`status` continua `active`)
   - **A sequência não é gravada** — só o ganhador. `commit_draw` não mudou
   - Banco: `preview_draw(p_group_id, p_excluded_quota_ids uuid[] DEFAULT '{}')` — o parâmetro novo tem default, por isso a migration pôde ser aplicada antes do deploy sem quebrar o app que estava no ar. Novo erro `all_quotas_drawn` (409) separa "todas já saíram nesta rodada" de "grupo esgotado" (`no_active_quotas`)
   - A rodada vive no `DrawPageClient` e é compartilhada com o modo apresentação — alternar entre os dois não perde as bolas já sorteadas
   - Gotcha: `onEliminate()` e `previewWinner()` rodam no mesmo tick, então `eliminatedRef` (não o state) é a fonte de verdade ao montar a requisição — ler o state mandaria a lista desatualizada e a bola recém-eliminada voltaria ao bolo
   - A lógica de eliminação já existia como fluxo legado client-side (`remainingNumbers` / `drawnNumbers` / `finishDraw`), desligada desde que o `serverMode` passou a valer; foi **religada**, não reescrita

## Próximo passo

**Validar o sorteio por eliminação em uso real** — está no ar, mas ainda não foi exercitado com um grupo de verdade. O que observar no próximo sorteio: a bola sorteada não repete dentro da rodada; alternar para o modo apresentação preserva as bolas já eliminadas; confirmar o ganhador contempla a cota certa; e no sorteio seguinte quem foi eliminado por ausência aparece de volta no bolo.

> Sem grupo de teste em produção: o banco do Supabase **é** a produção, então a validação é observacional, no sorteio real, não com dados descartáveis.

Depois disso, pela ordem recomendada em `docs/PLANO-MELHORIAS.md` §5: **Onda 2 (animação e percepção de velocidade)** e **Onda 3 (cadastro)** — ambas desbloqueadas. A **Onda 4 (funções novas)** segue bloqueada aguardando a lista de funções desejadas do operador.

## Referências rápidas

- Tela do grupo/cotas: `app/(protected)/groups/[id]/GroupDetailClient.tsx`
- Sorteio: `app/(protected)/groups/[id]/draw/` + `components/draw/DrawMachine.tsx` / `DrawPresentation.tsx`
- RPCs do sorteio: `supabase/migrations/20260717120000_*` e `20260717130000_*`
- IDs úteis (produção): Grupo Família 2 = `99c9b2f5-643d-4be2-8df3-a0882bee5dd3` · Grupo 4 = `4f868a09-db01-4070-b34d-d7600ea24a96`
