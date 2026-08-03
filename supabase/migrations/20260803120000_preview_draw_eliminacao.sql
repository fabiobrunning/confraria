-- Migration: preview_draw passa a excluir as cotas já sorteadas na rodada
--
-- Regra real do consórcio (decidida com o operador em 2026-08-03): o sorteio é
-- POR ELIMINAÇÃO, não com reposição. Sai a bola, o admin olha se o cotista está
-- presente; se não está, sorteia de novo e AQUELA BOLA NÃO VOLTA nesta rodada.
-- Repete até sair alguém presente, e só então confirma o ganhador.
--
-- A versão anterior de preview_draw(uuid) montava o bolo com TODAS as cotas
-- ativas a cada chamada, então a cota já sorteada voltava e podia sair de novo.
--
-- O que esta migration muda:
--   * preview_draw(group, excluded[]) tira do bolo as cotas já sorteadas na
--     rodada corrente. A exclusão é POR RODADA e vive no cliente — nada é
--     gravado: quem foi eliminado hoje continua `active` e volta a participar
--     normalmente no sorteio do mês que vem.
--   * novo erro `all_quotas_drawn`: o grupo tem cotas ativas, mas todas já
--     saíram nesta rodada. É diferente de `no_active_quotas` (grupo esgotado),
--     e a UI precisa distinguir os dois.
--
-- O que NÃO muda: commit_draw. Continua recebendo a cota escolhida no preview,
-- validando que está ativa e pertence ao grupo, e gravando só o ganhador — a
-- sequência da rodada não é persistida (decisão do operador).

DROP FUNCTION IF EXISTS public.preview_draw(uuid);

CREATE OR REPLACE FUNCTION public.preview_draw(
  p_group_id           uuid,
  p_excluded_quota_ids uuid[] DEFAULT '{}'::uuid[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seed         double precision;
  v_pool         jsonb;
  v_quota        record;
  v_active_count integer;
  v_excluded     uuid[] := COALESCE(p_excluded_quota_ids, '{}'::uuid[]);
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING errcode = '42501';
  END IF;

  -- Quantas cotas o grupo tem em jogo, ignorando a rodada. Serve para separar
  -- "grupo esgotado" de "todas já saíram nesta rodada".
  SELECT count(*)
    INTO v_active_count
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active';

  IF v_active_count = 0 THEN
    RAISE EXCEPTION 'no_active_quotas' USING errcode = '22023';
  END IF;

  -- Bolo da rodada: ativas MENOS as que já saíram.
  SELECT jsonb_agg(quota_number ORDER BY quota_number)
    INTO v_pool
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active'
     AND NOT (id = ANY (v_excluded));

  IF v_pool IS NULL OR jsonb_array_length(v_pool) < 1 THEN
    RAISE EXCEPTION 'all_quotas_drawn' USING errcode = '22023';
  END IF;

  -- Seleção aleatória com seed. O seed é devolvido e gravado no commit para
  -- registro, mas NÃO reproduz o resultado: setseed()+ORDER BY random() não é
  -- estável entre conexões do pool (foi exatamente por isso que a migration
  -- 20260717130000 passou a mandar a cota escolhida para o commit).
  v_seed := random();
  PERFORM setseed(v_seed);

  SELECT id, quota_number
    INTO v_quota
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active'
     AND NOT (id = ANY (v_excluded))
   ORDER BY random()
   LIMIT 1;

  RETURN jsonb_build_object(
    'success',        true,
    'winningNumber',  v_quota.quota_number,
    'winningQuotaId', v_quota.id,
    'seed',           v_seed,
    'pool',           v_pool,
    'remaining',      jsonb_array_length(v_pool)
  );
END;
$$;

COMMENT ON FUNCTION public.preview_draw(uuid, uuid[]) IS
  'Preview do sorteio por eliminação (read-only): escolhe um candidato entre as cotas ativas MENOS as já sorteadas na rodada (p_excluded_quota_ids) e devolve candidato + seed + bolo restante. Não grava nada e não contempla ninguém. Exclusão é por rodada: cota eliminada hoje segue `active` e volta no próximo sorteio. Erros: no_active_quotas (grupo esgotado) e all_quotas_drawn (todas já saíram nesta rodada). Admin-only. Par com commit_draw(group, quota, seed).';

REVOKE ALL ON FUNCTION public.preview_draw(uuid, uuid[]) FROM public;
GRANT EXECUTE ON FUNCTION public.preview_draw(uuid, uuid[]) TO authenticated;
