-- Migration: execute_draw() — atomic draw execution (Story 4.1 / finding C1)
-- Replaces the 4 sequential, non-transactional writes previously done in
-- app/api/draws/[groupId]/execute/route.ts with a single atomic Postgres
-- function. If any step fails, the whole operation rolls back.
--
-- Authorization reuses the existing public.is_admin() helper (SECURITY DEFINER).

CREATE OR REPLACE FUNCTION public.execute_draw(
  p_group_id uuid,
  p_drawn_numbers jsonb,
  p_winning_number integer,
  p_winner_position integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quota        record;
  v_draw         public.draws%ROWTYPE;
  v_active_count integer;
  v_group_closed boolean := false;
BEGIN
  -- Authorization (same rule enforced elsewhere via is_admin())
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING errcode = '42501';
  END IF;

  -- Input validation (mirrors the previous route-level checks)
  IF p_drawn_numbers IS NULL OR jsonb_typeof(p_drawn_numbers) <> 'array'
     OR jsonb_array_length(p_drawn_numbers) < 1 THEN
    RAISE EXCEPTION 'at_least_one_number' USING errcode = '22023';
  END IF;

  IF p_winner_position < 1 THEN
    RAISE EXCEPTION 'winner_position_min' USING errcode = '22023';
  END IF;

  -- Locate and lock the winning quota to avoid concurrent double-contemplation
  SELECT id, member_id, status
    INTO v_quota
    FROM public.quotas
   WHERE group_id = p_group_id
     AND quota_number = p_winning_number
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'winning_quota_not_found' USING errcode = '22023';
  END IF;

  IF v_quota.status = 'contemplated' THEN
    RAISE EXCEPTION 'quota_already_contemplated' USING errcode = '22023';
  END IF;

  -- 1. Soft-delete any existing active draw for this group
  UPDATE public.draws
     SET deleted_at = now()
   WHERE group_id = p_group_id
     AND deleted_at IS NULL;

  -- 2. Insert the new draw record
  INSERT INTO public.draws (
    group_id, winning_quota_id, winning_number, drawn_numbers, winner_position
  )
  VALUES (
    p_group_id, v_quota.id, p_winning_number, p_drawn_numbers, p_winner_position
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
    'success',        true,
    'draw',           to_jsonb(v_draw),
    'quotaUpdated',   true,
    'groupClosed',    v_group_closed,
    'remainingQuotas', v_active_count
  );
END;
$$;

COMMENT ON FUNCTION public.execute_draw(uuid, jsonb, integer, integer) IS
  'Atomically executes a consortium draw: soft-deletes prior active draw, inserts new draw, contemplates the winning quota, and closes the group when exhausted. Admin-only (is_admin()). Story 4.1 / C1.';

-- Only authenticated users may call it; the function itself enforces admin.
REVOKE ALL ON FUNCTION public.execute_draw(uuid, jsonb, integer, integer) FROM public;
GRANT EXECUTE ON FUNCTION public.execute_draw(uuid, jsonb, integer, integer) TO authenticated;
