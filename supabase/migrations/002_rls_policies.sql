-- RLS Policies for The Official App

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE official_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE official_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE replacement_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payout_exports ENABLE ROW LEVEL SECURITY;

-- Helper: check if user is member of tenant
CREATE OR REPLACE FUNCTION is_tenant_member(check_tenant_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM tenant_memberships
    WHERE tenant_id = check_tenant_id AND user_id = check_user_id AND status = 'active'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Helper: check if user is admin of tenant (league_admin or school_admin)
CREATE OR REPLACE FUNCTION is_tenant_admin(check_tenant_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM tenant_memberships
    WHERE tenant_id = check_tenant_id AND user_id = check_user_id AND status = 'active'
    AND role IN ('league_admin', 'school_admin')
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Helper: check if user is super_admin
CREATE OR REPLACE FUNCTION is_super_admin(check_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = check_user_id AND role = 'super_admin'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============ TENANTS ============
-- Members can read their tenants
CREATE POLICY "tenants_select_member" ON tenants
  FOR SELECT USING (
    is_tenant_member(id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- Admins can insert/update their tenant (when creating)
CREATE POLICY "tenants_insert_admin" ON tenants
  FOR INSERT WITH CHECK (true); -- validated in app, creator gets membership

CREATE POLICY "tenants_update_admin" ON tenants
  FOR UPDATE USING (is_tenant_admin(id, auth.uid()) OR is_super_admin(auth.uid()));

-- ============ PROFILES ============
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- Super admin can read all
CREATE POLICY "profiles_select_super_admin" ON profiles
  FOR SELECT USING (is_super_admin(auth.uid()));

-- ============ TENANT MEMBERSHIPS ============
CREATE POLICY "tenant_memberships_select_member" ON tenant_memberships
  FOR SELECT USING (
    user_id = auth.uid() OR is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "tenant_memberships_insert_admin" ON tenant_memberships
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "tenant_memberships_update_admin" ON tenant_memberships
  FOR UPDATE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid()) OR user_id = auth.uid()
  );

-- ============ TENANT INVITES ============
CREATE POLICY "tenant_invites_select_member" ON tenant_invites
  FOR SELECT USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "tenant_invites_insert_admin" ON tenant_invites
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ VENUES ============
CREATE POLICY "venues_select_member" ON venues
  FOR SELECT USING (
    is_tenant_member(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "venues_insert_admin" ON venues
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "venues_update_admin" ON venues
  FOR UPDATE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "venues_delete_admin" ON venues
  FOR DELETE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ TEAMS ============
CREATE POLICY "teams_select_member" ON teams
  FOR SELECT USING (
    is_tenant_member(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "teams_insert_admin" ON teams
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "teams_update_admin" ON teams
  FOR UPDATE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "teams_delete_admin" ON teams
  FOR DELETE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ GAMES ============
CREATE POLICY "games_select_member" ON games
  FOR SELECT USING (
    is_tenant_member(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "games_insert_admin" ON games
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "games_update_admin" ON games
  FOR UPDATE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "games_delete_admin" ON games
  FOR DELETE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ OFFICIAL PROFILES ============
CREATE POLICY "official_profiles_select_own" ON official_profiles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "official_profiles_select_admin" ON official_profiles
  FOR SELECT USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "official_profiles_insert_own" ON official_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "official_profiles_update_own" ON official_profiles
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "official_profiles_insert_admin" ON official_profiles
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ OFFICIAL AVAILABILITY ============
-- Officials can only see and manage their own
CREATE POLICY "official_availability_select_own" ON official_availability
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "official_availability_select_admin" ON official_availability
  FOR SELECT USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "official_availability_insert_own" ON official_availability
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "official_availability_update_own" ON official_availability
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "official_availability_delete_own" ON official_availability
  FOR DELETE USING (user_id = auth.uid());

-- ============ ASSIGNMENTS ============
CREATE POLICY "assignments_select_official" ON assignments
  FOR SELECT USING (official_user_id = auth.uid());

CREATE POLICY "assignments_select_admin" ON assignments
  FOR SELECT USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "assignments_insert_admin" ON assignments
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "assignments_update_admin" ON assignments
  FOR UPDATE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "assignments_update_official" ON assignments
  FOR UPDATE USING (official_user_id = auth.uid());

-- ============ REPLACEMENT REQUESTS ============
CREATE POLICY "replacement_requests_select_member" ON replacement_requests
  FOR SELECT USING (
    is_tenant_member(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "replacement_requests_insert_admin" ON replacement_requests
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "replacement_requests_update_admin" ON replacement_requests
  FOR UPDATE USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ NOTIFICATIONS ============
CREATE POLICY "notifications_select_own" ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "notifications_update_own" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "notifications_insert_system" ON notifications
  FOR INSERT WITH CHECK (true); -- service role or app logic

-- ============ MEDIA ============
CREATE POLICY "media_select_member" ON media
  FOR SELECT USING (
    is_tenant_member(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "media_insert_member" ON media
  FOR INSERT WITH CHECK (
    is_tenant_member(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ SUBSCRIPTIONS ============
CREATE POLICY "subscriptions_select_admin" ON subscriptions
  FOR SELECT USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "subscriptions_insert_admin" ON subscriptions
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "subscriptions_update_service" ON subscriptions
  FOR UPDATE USING (true); -- webhook uses service role

-- ============ PAYOUT EXPORTS ============
CREATE POLICY "payout_exports_select_admin" ON payout_exports
  FOR SELECT USING (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

CREATE POLICY "payout_exports_insert_admin" ON payout_exports
  FOR INSERT WITH CHECK (
    is_tenant_admin(tenant_id, auth.uid()) OR is_super_admin(auth.uid())
  );

-- ============ PUBLIC SCHEDULE VIEW (read-only, safe data) ============
-- Games for public view: no private contact info, just game/venue/teams
CREATE OR REPLACE VIEW public_schedule AS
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
FROM games g
JOIN tenants t ON g.tenant_id = t.id
LEFT JOIN venues v ON g.venue_id = v.id
LEFT JOIN teams ht ON g.home_team_id = ht.id
LEFT JOIN teams at ON g.away_team_id = at.id
WHERE g.status != 'canceled';
