-- Migration: delete_quota() — admin removes a quota and cascades group totals
--
-- Deleting a quota from a group:
--   * only ACTIVE quotas may be deleted (a contemplated quota already won a draw)
--   * never leave the group with zero quotas
--   * renumber the remaining quotas contiguously 1..N (operator decision:
--     sequential numbering, no gaps)
--   * recompute group totals: total_quotas = count, asset_value (prize/valor do
--     bem) = monthly_value * total_quotas  → fewer installments + smaller prize
--
-- Historical draws keep their winning_number as a snapshot; the canonical
-- reference is draws.winning_quota_id (stable across renumbering).

CREATE OR REPLACE FUNCTION public.delete_quota(p_quota_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_group_id uuid;
  v_status   text;
  v_count    integer;
  v_total    integer;
  v_monthly  numeric;
  v_asset    numeric;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING errcode = '42501';
  END IF;

  SELECT group_id, status INTO v_group_id, v_status
    FROM public.quotas
   WHERE id = p_quota_id
   FOR UPDATE;

  IF v_group_id IS NULL THEN
    RAISE EXCEPTION 'quota_not_found' USING errcode = '22023';
  END IF;

  IF v_status <> 'active' THEN
    RAISE EXCEPTION 'quota_not_active' USING errcode = '22023';
  END IF;

  SELECT count(*) INTO v_count FROM public.quotas WHERE group_id = v_group_id;
  IF v_count <= 1 THEN
    RAISE EXCEPTION 'last_quota' USING errcode = '22023';
  END IF;

  DELETE FROM public.quotas WHERE id = p_quota_id;

  -- Renumber remaining quotas contiguously to 1..N. Two-phase (offset then set)
  -- to avoid transient UNIQUE(group_id, quota_number) violations.
  UPDATE public.quotas
     SET quota_number = quota_number + 1000000
   WHERE group_id = v_group_id;

  WITH ordered AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY quota_number) AS rn
      FROM public.quotas
     WHERE group_id = v_group_id
  )
  UPDATE public.quotas q
     SET quota_number = o.rn
    FROM ordered o
   WHERE q.id = o.id;

  -- Recompute group totals.
  SELECT count(*) INTO v_total FROM public.quotas WHERE group_id = v_group_id;
  SELECT monthly_value INTO v_monthly FROM public.groups WHERE id = v_group_id;
  v_asset := COALESCE(v_monthly, 0) * v_total;

  UPDATE public.groups
     SET total_quotas = v_total,
         asset_value  = v_asset
   WHERE id = v_group_id;

  RETURN jsonb_build_object(
    'success',      true,
    'groupId',      v_group_id,
    'totalQuotas',  v_total,
    'assetValue',   v_asset,
    'monthlyValue', v_monthly
  );
END;
$$;

COMMENT ON FUNCTION public.delete_quota(uuid) IS
  'Admin deletes an ACTIVE quota, renumbers remaining quotas 1..N, and recomputes group total_quotas + asset_value (= monthly_value * total_quotas). Blocks deleting a contemplated or the last quota. Admin-only (is_admin()).';

REVOKE ALL ON FUNCTION public.delete_quota(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.delete_quota(uuid) TO authenticated;
