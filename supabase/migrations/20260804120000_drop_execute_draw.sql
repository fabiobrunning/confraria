-- Migration: remove a função legada execute_draw()
--
-- Histórico: execute_draw() foi o sorteio de clique único (EPIC-4, Stories 4.1
-- e 4.2) — decidia, gravava e contemplava numa transação só. Foi substituída em
-- 2026-07-17 pelo fluxo de 2 passos (preview_draw + commit_draw), que é o que o
-- app usa desde então, e a migration do split a deixou no banco "por backward
-- compatibility".
--
-- Essa compatibilidade nunca teve consumidor: o único cliente do banco é este
-- app, e a rota que a chamava (app/api/draws/[groupId]/execute/route.ts) foi
-- removida junto com esta migration. Manter uma função SECURITY DEFINER que
-- contempla cota sem passar pela confirmação do admin é superfície de risco
-- sem contrapartida — o fluxo aprovado exige preview + confirmação explícita.
--
-- Assinaturas:
--   * execute_draw(uuid, jsonb, integer, integer) — já removida pela migration
--     20260706130000; o DROP abaixo é defensivo (IF EXISTS) para bancos que
--     tenham divergido.
--   * execute_draw(uuid) — a que de fato ainda existe e sai aqui.
--
-- Não afeta dados: a função não é referenciada por view, trigger ou constraint,
-- e os sorteios já gravados na tabela `draws` seguem intactos.

DROP FUNCTION IF EXISTS public.execute_draw(uuid, jsonb, integer, integer);
DROP FUNCTION IF EXISTS public.execute_draw(uuid);
