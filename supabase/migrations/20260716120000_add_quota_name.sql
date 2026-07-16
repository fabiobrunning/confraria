/*
  # Add name column to quotas

  ## Purpose
  Allows admins to manually rename each quota within a group.
  Display falls back to "#<quota_number>" when name is NULL.

  ## Changes
  - `quotas.name` (text, nullable) - Custom display name for the quota

  ## Security
  - No RLS changes needed: "Quotas update policy" already restricts
    UPDATE to admins via public.is_admin() (see 20260218130000).
*/

ALTER TABLE public.quotas ADD COLUMN IF NOT EXISTS name TEXT;

COMMENT ON COLUMN public.quotas.name IS 'Custom display name set by admin; UI falls back to #quota_number when NULL';
