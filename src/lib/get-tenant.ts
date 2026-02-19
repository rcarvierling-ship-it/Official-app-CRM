import { createClient } from "@/lib/supabase/server";

export async function getCurrentTenantId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("default_tenant_id")
    .eq("id", user.id)
    .single();

  if (profile?.default_tenant_id) return profile.default_tenant_id;

  const { data: membership } = await supabase
    .from("tenant_memberships")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .single();

  return membership?.tenant_id ?? null;
}

export async function getTenantFromSearchParams(
  searchParams: { tenant?: string }
): Promise<string | null> {
  const tenantFromQuery = searchParams?.tenant;
  if (tenantFromQuery) return tenantFromQuery;
  return getCurrentTenantId();
}
