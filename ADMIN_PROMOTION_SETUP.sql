-- BEGIN ADMIN PROMOTION
-- Run this block once in the Wastedge Supabase SQL Editor.
-- Installation does not promote any accounts.
BEGIN;
CREATE SCHEMA IF NOT EXISTS wastedge_private;
REVOKE CREATE ON SCHEMA wastedge_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA wastedge_private TO authenticated;

-- A normal profile edit or signup must never grant administrator access.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
REVOKE UPDATE ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (role, id, email) ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (full_name, phone, avatar_url) ON public.profiles TO authenticated;
DROP POLICY IF EXISTS no_admin_signup ON public.profiles;
CREATE POLICY no_admin_signup ON public.profiles AS RESTRICTIVE FOR INSERT
  TO anon, authenticated WITH CHECK (role <> 'admin');

CREATE TABLE IF NOT EXISTS wastedge_private.admin_promotions (
  promoted_id uuid NOT NULL,
  granted_by uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON wastedge_private.admin_promotions FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION wastedge_private.promote_customer(target_id uuid, expected_email text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $grant_admin$
DECLARE
  actor uuid := auth.uid();
  promoted uuid;
BEGIN
  IF actor IS NULL OR actor = target_id OR NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = actor AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.profiles AS p SET role = 'admin'
  WHERE p.id = target_id AND p.role = 'customer'
    AND pg_catalog.lower(p.email) = pg_catalog.lower(expected_email)
    AND NOT EXISTS (SELECT 1 FROM public.vendors v WHERE v.user_id = p.id)
    AND EXISTS (
      SELECT 1 FROM auth.users u WHERE u.id = p.id
        AND pg_catalog.lower(u.email) = pg_catalog.lower(p.email)
        AND u.email_confirmed_at IS NOT NULL
    )
  RETURNING p.id INTO promoted;
  IF promoted IS NULL THEN
    RAISE EXCEPTION 'A confirmed customer account with matching email is required' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO wastedge_private.admin_promotions (promoted_id, granted_by) VALUES (promoted, actor);
  RETURN promoted;
END;
$grant_admin$;
REVOKE ALL ON FUNCTION wastedge_private.promote_customer(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION wastedge_private.promote_customer(uuid,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.promote_customer_to_admin(target_id uuid, expected_email text)
RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $rpc$
  SELECT wastedge_private.promote_customer(target_id, expected_email);
$rpc$;
REVOKE ALL ON FUNCTION public.promote_customer_to_admin(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_customer_to_admin(uuid,text) TO authenticated;
COMMIT;
-- END ADMIN PROMOTION
