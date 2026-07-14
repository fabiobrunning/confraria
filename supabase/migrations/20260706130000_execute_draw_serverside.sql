-- Migration: execute_draw() server-side auditable draw (Story 4.2 / finding C2)
-- Evolves the atomic execute_draw() from Story 4.1: the WINNER is now decided
-- on the server via a seeded random selection among active quotas, instead of
-- being received from the client. Stores the seed and the eligible pool so the
-- result is auditable/reproducible. The front-end only animates the reveal.

-- Audit columns
ALTER TABLE public.draws ADD COLUMN IF NOT EXISTS seed double precision;
ALTER TABLE public.draws ADD COLUMN IF NOT EXISTS algorithm text;

COMMENT ON COLUMN public.draws.seed IS 'Seed passed to setseed() before the random selection — enables reproducing the winner. Story 4.2/C2.';
COMMENT ON COLUMN public.draws.algorithm IS 'Identifier of the selection algorithm used (e.g. pg_setseed_random_v1).';

-- Replace the Story 4.1 signature (client-supplied winner) with the server-decided one.
DROP FUNCTION IF EXISTS public.execute_draw(uuid, jsonb, integer, integer);

CREATE OR REPLACE FUNCTION public.execute_draw(p_group_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seed         double precision;
  v_pool         jsonb;
  v_quota        record;
  v_draw         public.draws%ROWTYPE;
  v_active_count integer;
  v_group_closed boolean := false;
BEGIN
  -- Authorization (same rule enforced elsewhere via is_admin())
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING errcode = '42501';
  END IF;

  -- Snapshot the eligible pool (all active quotas) for audit
  SELECT jsonb_agg(quota_number ORDER BY quota_number)
    INTO v_pool
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active';

  IF v_pool IS NULL OR jsonb_array_length(v_pool) < 1 THEN
    RAISE EXCEPTION 'no_active_quotas' USING errcode = '22023';
  END IF;

  -- Seeded, server-side random selection (reproducible from seed + pool).
  v_seed := random();
  PERFORM setseed(v_seed);

  SELECT id, quota_number, member_id
    INTO v_quota
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active'
   ORDER BY random()
   LIMIT 1
   FOR UPDATE;

  -- 1. Soft-delete any existing active draw for this group
  UPDATE public.draws
     SET deleted_at = now()
   WHERE group_id = p_group_id
     AND deleted_at IS NULL;

  -- 2. Insert the new draw record (winner decided above)
  INSERT INTO public.draws (
    group_id, winning_quota_id, winning_number, drawn_numbers,
    winner_position, seed, algorithm
  )
  VALUES (
    p_group_id, v_quota.id, v_quota.quota_number, v_pool,
    1, v_seed, 'pg_setseed_random_v1'
  )
  RETURNING * INTO v_draw;

  -- 3. Mark the winning quota as contemplated
  UPDATE public.quotas
     SET status = 'contemplated'
   WHERE id = v_quota.id;

  -- 4. Close the group if no active quotas remain
  SELECT count(*)
    INTO v_active_count
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active';

  IF v_active_count = 0 THEN
    UPDATE public.groups
       SET is_active = false
     WHERE id = p_group_id;
    v_group_closed := true;
  END IF;

  RETURN jsonb_build_object(
    'success',         true,
    'draw',            to_jsonb(v_draw),
    'winningNumber',   v_quota.quota_number,
    'winningQuotaId',  v_quota.id,
    'groupClosed',     v_group_closed,
    'remainingQuotas', v_active_count
  );
END;
$$;

COMMENT ON FUNCTION public.execute_draw(uuid) IS
  'Server-side auditable consortium draw (Story 4.2/C2): selects the winner among active quotas via seeded random, persists atomically with seed + eligible pool for reproducibility, contemplates the quota and closes the group when exhausted. Admin-only (is_admin()).';

REVOKE ALL ON FUNCTION public.execute_draw(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.execute_draw(uuid) TO authenticated;
