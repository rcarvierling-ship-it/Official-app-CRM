-- ============================================================
-- Bootstrap: Fix "permission denied for schema public"
-- ============================================================
-- Run this FIRST in Supabase Dashboard > SQL Editor if you get permission errors.
-- Then run full_schema.sql

GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;

-- If tables already exist, grant on them too
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
    EXECUTE format('GRANT ALL ON public.%I TO anon, authenticated, service_role', r.tablename);
  END LOOP;
END $$;

SELECT 'Grants applied.' as status;
