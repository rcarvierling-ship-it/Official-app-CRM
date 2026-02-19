-- ============================================================
-- The Official App - Full Schema (run in Supabase SQL Editor)
-- ============================================================
-- Copy and paste this entire file into Supabase Dashboard > SQL Editor > New query
-- IMPORTANT: Use the SQL Editor in your project (Dashboard > SQL Editor). Do NOT run from app code.

-- ============ SCHEMA PERMISSIONS (fixes "permission denied for schema public") ============
-- Run in Supabase Dashboard > SQL Editor (uses postgres - has full access).
-- If you get permission errors, run this block alone first, then the rest:
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============ TENANTS ============
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL CHECK (type IN ('league', 'school')),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'America/New_York',
  primary_sport TEXT,
  mascot TEXT,
  primary_color TEXT,
  secondary_color TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add columns for existing installs
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tenants' AND column_name='primary_sport') THEN
    ALTER TABLE public.tenants ADD COLUMN primary_sport TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='tenants' AND column_name='mascot') THEN
    ALTER TABLE public.tenants ADD COLUMN mascot TEXT;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_tenants_slug ON public.tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_type ON public.tenants(type);

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'fan' CHECK (role IN ('super_admin', 'league_admin', 'school_admin', 'coach', 'official', 'scorekeeper', 'fan')),
  onboarding_complete BOOLEAN NOT NULL DEFAULT false,
  default_tenant_id UUID REFERENCES public.tenants(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_default_tenant ON public.profiles(default_tenant_id);

-- ============ TENANT MEMBERSHIPS ============
CREATE TABLE IF NOT EXISTS public.tenant_memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('league_admin', 'school_admin', 'coach', 'official', 'scorekeeper', 'fan')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_tenant_memberships_tenant ON public.tenant_memberships(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_memberships_user ON public.tenant_memberships(user_id);

-- ============ TENANT INVITES ============
CREATE TABLE IF NOT EXISTS public.tenant_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tenant_invites_token ON public.tenant_invites(token);
CREATE INDEX IF NOT EXISTS idx_tenant_invites_tenant ON public.tenant_invites(tenant_id);

-- ============ VENUES ============
CREATE TABLE IF NOT EXISTS public.venues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venues_tenant ON public.venues(tenant_id);

-- ============ TEAMS ============
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  level TEXT CHECK (level IN ('Varsity', 'JV', 'Club')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teams_tenant ON public.teams(tenant_id);

-- ============ GAMES ============
CREATE TABLE IF NOT EXISTS public.games (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  sport TEXT NOT NULL,
  level TEXT,
  home_team_id UUID REFERENCES public.teams(id),
  away_team_id UUID REFERENCES public.teams(id),
  venue_id UUID REFERENCES public.venues(id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  required_officials INT NOT NULL DEFAULT 2,
  required_cert_level TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'final', 'canceled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_games_tenant ON public.games(tenant_id);
CREATE INDEX IF NOT EXISTS idx_games_venue ON public.games(venue_id);
CREATE INDEX IF NOT EXISTS idx_games_start_time ON public.games(start_time);
CREATE INDEX IF NOT EXISTS idx_games_status ON public.games(status);

-- ============ OFFICIAL PROFILES ============
CREATE TABLE IF NOT EXISTS public.official_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cert_level TEXT,
  sports TEXT[] NOT NULL DEFAULT '{}',
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_official_profiles_tenant ON public.official_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_official_profiles_user ON public.official_profiles(user_id);

-- ============ OFFICIAL AVAILABILITY ============
CREATE TABLE IF NOT EXISTS public.official_availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('weekly', 'override')),
  day_of_week INT CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME,
  end_time TIME,
  date DATE,
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_official_availability_tenant_user ON public.official_availability(tenant_id, user_id);
CREATE INDEX IF NOT EXISTS idx_official_availability_date ON public.official_availability(date);

-- ============ ASSIGNMENTS ============
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  official_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'accepted', 'declined', 'canceled', 'completed')),
  pay_rate_cents INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_tenant ON public.assignments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_assignments_game ON public.assignments(game_id);
CREATE INDEX IF NOT EXISTS idx_assignments_official ON public.assignments(official_user_id);

-- ============ REPLACEMENT REQUESTS ============
CREATE TABLE IF NOT EXISTS public.replacement_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'filled', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_replacement_requests_tenant ON public.replacement_requests(tenant_id);
CREATE INDEX IF NOT EXISTS idx_replacement_requests_game ON public.replacement_requests(game_id);

-- ============ NOTIFICATIONS ============
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(user_id, read);

-- ============ MEDIA ============
CREATE TABLE IF NOT EXISTS public.media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES auth.users(id),
  bucket_path TEXT NOT NULL,
  game_id UUID REFERENCES public.games(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_tenant ON public.media(tenant_id);

-- ============ SUBSCRIPTIONS ============
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE UNIQUE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'inactive' CHECK (status IN ('active', 'inactive', 'past_due', 'canceled')),
  plan TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant ON public.subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON public.subscriptions(stripe_customer_id);

-- ============ PAYOUT EXPORTS ============
CREATE TABLE IF NOT EXISTS public.payout_exports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  range_start DATE NOT NULL,
  range_end DATE NOT NULL,
  csv_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payout_exports_tenant ON public.payout_exports(tenant_id);

-- ============ HELPER FUNCTIONS ============
CREATE OR REPLACE FUNCTION public.get_user_tenant_ids(user_uuid UUID)
RETURNS SETOF UUID AS $$
  SELECT tenant_id FROM public.tenant_memberships
  WHERE user_id = user_uuid AND status = 'active';
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists (for re-runs), then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ RLS: HELPER FUNCTIONS ============
CREATE OR REPLACE FUNCTION public.is_tenant_member(check_tenant_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_memberships
    WHERE tenant_id = check_tenant_id AND user_id = check_user_id AND status = 'active'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_tenant_admin(check_tenant_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tenant_memberships
    WHERE tenant_id = check_tenant_id AND user_id = check_user_id AND status = 'active'
    AND role IN ('league_admin', 'school_admin')
  );
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin(check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = check_user_id AND role = 'super_admin'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============ RLS: ENABLE ON ALL TABLES ============
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.official_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.official_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.replacement_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_exports ENABLE ROW LEVEL SECURITY;

-- ============ RLS: DROP EXISTING POLICIES (for re-runs) ============
DO $$ 
DECLARE r RECORD;
 tbl TEXT[] := ARRAY['tenants','profiles','tenant_memberships','tenant_invites','venues','teams','games','official_profiles','official_availability','assignments','replacement_requests','notifications','media','subscriptions','payout_exports'];
 t TEXT;
BEGIN
  FOREACH t IN ARRAY tbl LOOP
    FOR r IN (SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t) LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, t);
    END LOOP;
  END LOOP;
END $$;

-- ============ RLS: TENANTS ============
CREATE POLICY "tenants_select_member" ON public.tenants FOR SELECT USING (public.is_tenant_member(id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "tenants_insert_admin" ON public.tenants FOR INSERT WITH CHECK (true);
CREATE POLICY "tenants_update_admin" ON public.tenants FOR UPDATE USING (public.is_tenant_admin(id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: PROFILES ============
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "profiles_select_super_admin" ON public.profiles FOR SELECT USING (public.is_super_admin(auth.uid()));

-- ============ RLS: TENANT_MEMBERSHIPS ============
CREATE POLICY "tenant_memberships_select_member" ON public.tenant_memberships FOR SELECT USING (user_id = auth.uid() OR public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "tenant_memberships_insert_admin" ON public.tenant_memberships FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "tenant_memberships_update_admin" ON public.tenant_memberships FOR UPDATE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()) OR user_id = auth.uid());

-- ============ RLS: TENANT_INVITES ============
CREATE POLICY "tenant_invites_select_member" ON public.tenant_invites FOR SELECT USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "tenant_invites_insert_admin" ON public.tenant_invites FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: VENUES ============
CREATE POLICY "venues_select_member" ON public.venues FOR SELECT USING (public.is_tenant_member(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "venues_insert_admin" ON public.venues FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "venues_update_admin" ON public.venues FOR UPDATE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "venues_delete_admin" ON public.venues FOR DELETE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: TEAMS ============
CREATE POLICY "teams_select_member" ON public.teams FOR SELECT USING (public.is_tenant_member(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "teams_insert_admin" ON public.teams FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "teams_update_admin" ON public.teams FOR UPDATE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "teams_delete_admin" ON public.teams FOR DELETE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: GAMES ============
CREATE POLICY "games_select_member" ON public.games FOR SELECT USING (public.is_tenant_member(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "games_insert_admin" ON public.games FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "games_update_admin" ON public.games FOR UPDATE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "games_delete_admin" ON public.games FOR DELETE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: OFFICIAL_PROFILES ============
CREATE POLICY "official_profiles_select_own" ON public.official_profiles FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "official_profiles_select_admin" ON public.official_profiles FOR SELECT USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "official_profiles_insert_own" ON public.official_profiles FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "official_profiles_update_own" ON public.official_profiles FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "official_profiles_insert_admin" ON public.official_profiles FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: OFFICIAL_AVAILABILITY ============
CREATE POLICY "official_availability_select_own" ON public.official_availability FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "official_availability_select_admin" ON public.official_availability FOR SELECT USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "official_availability_insert_own" ON public.official_availability FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "official_availability_update_own" ON public.official_availability FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "official_availability_delete_own" ON public.official_availability FOR DELETE USING (user_id = auth.uid());

-- ============ RLS: ASSIGNMENTS ============
CREATE POLICY "assignments_select_official" ON public.assignments FOR SELECT USING (official_user_id = auth.uid());
CREATE POLICY "assignments_select_admin" ON public.assignments FOR SELECT USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "assignments_insert_admin" ON public.assignments FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "assignments_update_admin" ON public.assignments FOR UPDATE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "assignments_update_official" ON public.assignments FOR UPDATE USING (official_user_id = auth.uid());

-- ============ RLS: REPLACEMENT_REQUESTS ============
CREATE POLICY "replacement_requests_select_member" ON public.replacement_requests FOR SELECT USING (public.is_tenant_member(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "replacement_requests_insert_admin" ON public.replacement_requests FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "replacement_requests_update_admin" ON public.replacement_requests FOR UPDATE USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: NOTIFICATIONS ============
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "notifications_insert_system" ON public.notifications FOR INSERT WITH CHECK (true);

-- ============ RLS: MEDIA ============
CREATE POLICY "media_select_member" ON public.media FOR SELECT USING (public.is_tenant_member(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "media_insert_member" ON public.media FOR INSERT WITH CHECK (public.is_tenant_member(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ RLS: SUBSCRIPTIONS ============
CREATE POLICY "subscriptions_select_admin" ON public.subscriptions FOR SELECT USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "subscriptions_insert_admin" ON public.subscriptions FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "subscriptions_update_service" ON public.subscriptions FOR UPDATE USING (true);

-- ============ RLS: PAYOUT_EXPORTS ============
CREATE POLICY "payout_exports_select_admin" ON public.payout_exports FOR SELECT USING (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));
CREATE POLICY "payout_exports_insert_admin" ON public.payout_exports FOR INSERT WITH CHECK (public.is_tenant_admin(tenant_id, auth.uid()) OR public.is_super_admin(auth.uid()));

-- ============ PUBLIC SCHEDULE VIEW ============
DROP VIEW IF EXISTS public.public_schedule;
CREATE VIEW public.public_schedule AS
SELECT
  g.id,
  g.tenant_id,
  t.name as tenant_name,
  t.slug as tenant_slug,
  g.sport,
  g.level,
  g.start_time,
  g.end_time,
  g.status,
  v.name as venue_name,
  v.address as venue_address,
  ht.name as home_team_name,
  at.name as away_team_name
FROM public.games g
JOIN public.tenants t ON g.tenant_id = t.id
LEFT JOIN public.venues v ON g.venue_id = v.id
LEFT JOIN public.teams ht ON g.home_team_id = ht.id
LEFT JOIN public.teams at ON g.away_team_id = at.id
WHERE g.status != 'canceled';

-- ============ TABLE GRANTS (required for anon/authenticated/service_role) ============
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

-- Future tables (for migrations)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- ============ REALTIME ============
-- Enable Realtime for live assignment/notification updates (run manually if needed):
-- Dashboard > Database > Replication > add: assignments, replacement_requests, notifications

-- Done!
SELECT 'Schema created successfully.' as status;
