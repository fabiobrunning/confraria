-- Migration: split the draw into preview + commit (2-step flow)
--
-- Motivation: execute_draw() (Story 4.2/C2) decided AND persisted AND
-- contemplated the winner atomically on a single click. Operationally the
-- admin needs to be able to spin the machine several times and only
-- contemplate the quota on an explicit confirmation.
--
-- This splits the operation while preserving the server-side audit guarantee:
--   * preview_draw(group)      -> picks a winner via seeded random among ACTIVE
--                                 quotas and returns it + the seed + the pool.
--                                 READ-ONLY: writes nothing, contemplates nothing.
--   * commit_draw(group, seed) -> re-derives the winner deterministically from the
--                                 previewed seed (client cannot supply the winner),
--                                 then persists the draw, contemplates the quota and
--                                 closes the group when exhausted. This is the ONLY
--                                 step that mutates state.
--
-- execute_draw() is kept intact for backward compatibility but is no longer
-- used by the app.

-- ── preview_draw: read-only winner selection ────────────────────────────────
CREATE OR REPLACE FUNCTION public.preview_draw(p_group_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seed  double precision;
  v_pool  jsonb;
  v_quota record;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING errcode = '42501';
  END IF;

  SELECT jsonb_agg(quota_number ORDER BY quota_number)
    INTO v_pool
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active';

  IF v_pool IS NULL OR jsonb_array_length(v_pool) < 1 THEN
    RAISE EXCEPTION 'no_active_quotas' USING errcode = '22023';
  END IF;

  -- Seeded random selection. Returning the seed lets commit_draw reproduce
  -- exactly this winner without trusting a client-supplied quota id.
  v_seed := random();
  PERFORM setseed(v_seed);

  SELECT id, quota_number
    INTO v_quota
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active'
   ORDER BY random()
   LIMIT 1;

  RETURN jsonb_build_object(
    'success',        true,
    'winningNumber',  v_quota.quota_number,
    'winningQuotaId', v_quota.id,
    'seed',           v_seed,
    'pool',           v_pool
  );
END;
$$;

COMMENT ON FUNCTION public.preview_draw(uuid) IS
  'Read-only draw preview: selects a candidate winner among active quotas via seeded random and returns it + seed + pool. Writes nothing. Admin-only (is_admin()). Pair with commit_draw(group, seed).';

REVOKE ALL ON FUNCTION public.preview_draw(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.preview_draw(uuid) TO authenticated;

-- ── commit_draw: the only mutating step ─────────────────────────────────────
CREATE OR REPLACE FUNCTION public.commit_draw(p_group_id uuid, p_seed double precision)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pool         jsonb;
  v_quota        record;
  v_draw         public.draws%ROWTYPE;
  v_active_count integer;
  v_group_closed boolean := false;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING errcode = '42501';
  END IF;

  SELECT jsonb_agg(quota_number ORDER BY quota_number)
    INTO v_pool
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active';

  IF v_pool IS NULL OR jsonb_array_length(v_pool) < 1 THEN
    RAISE EXCEPTION 'no_active_quotas' USING errcode = '22023';
  END IF;

  -- Re-derive the winner deterministically from the previewed seed. The client
  -- only passes the seed, never the winner — integrity is kept on the server.
  PERFORM setseed(p_seed);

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

  -- 2. Insert the new draw record
  INSERT INTO public.draws (
    group_id, winning_quota_id, winning_number, drawn_numbers,
    winner_position, seed, algorithm
  )
  VALUES (
    p_group_id, v_quota.id, v_quota.quota_number, v_pool,
    1, p_seed, 'pg_setseed_random_v1'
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

COMMENT ON FUNCTION public.commit_draw(uuid, double precision) IS
  'Commits a previewed draw: re-derives the winner from the seed (no client-supplied winner), persists the draw with seed+pool for audit, contemplates the quota and closes the group when exhausted. Admin-only (is_admin()). Pair with preview_draw(group).';

REVOKE ALL ON FUNCTION public.commit_draw(uuid, double precision) FROM public;
GRANT EXECUTE ON FUNCTION public.commit_draw(uuid, double precision) TO authenticated;
