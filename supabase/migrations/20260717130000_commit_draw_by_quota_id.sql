-- Migration: commit_draw persists the EXACT previewed quota (correctness fix)
--
-- The first version of commit_draw(group, seed) tried to RE-DERIVE the winner
-- from the previewed seed via setseed()+ORDER BY random(). That is NOT reliable
-- across separate pooled connections (row scan order / plan can differ), so the
-- committed winner could differ from the candidate the admin saw and confirmed.
--
-- Fix: commit_draw now receives the winning quota id chosen at preview time and
-- persists THAT quota, after validating it is an active quota of the group. The
-- seed is still stored for audit. This keeps:
--   * admin-only (is_admin())
--   * server-side validation (the quota must be active AND belong to the group)
--   * correctness (confirmed winner == previewed candidate, always)
-- Letting an admin confirm a specific active quota is not an escalation: admins
-- already fully control quotas and may re-draw freely.

DROP FUNCTION IF EXISTS public.commit_draw(uuid, double precision);

CREATE OR REPLACE FUNCTION public.commit_draw(
  p_group_id         uuid,
  p_winning_quota_id uuid,
  p_seed             double precision
)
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

  -- Validate + lock the chosen quota: it must be ACTIVE and belong to the group.
  SELECT id, quota_number, member_id
    INTO v_quota
    FROM public.quotas
   WHERE id = p_winning_quota_id
     AND group_id = p_group_id
     AND status = 'active'
   FOR UPDATE;

  IF v_quota.id IS NULL THEN
    RAISE EXCEPTION 'invalid_quota' USING errcode = '22023';
  END IF;

  -- Snapshot the eligible pool (all active quotas) for audit.
  SELECT jsonb_agg(quota_number ORDER BY quota_number)
    INTO v_pool
    FROM public.quotas
   WHERE group_id = p_group_id
     AND status = 'active';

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

COMMENT ON FUNCTION public.commit_draw(uuid, uuid, double precision) IS
  'Commits a previewed draw: persists the EXACT quota chosen at preview time (validated active + in group), contemplates it and closes the group when exhausted. Seed stored for audit. Admin-only (is_admin()). Pair with preview_draw(group).';

REVOKE ALL ON FUNCTION public.commit_draw(uuid, uuid, double precision) FROM public;
GRANT EXECUTE ON FUNCTION public.commit_draw(uuid, uuid, double precision) TO authenticated;
