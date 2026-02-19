import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, TenantMembership } from "@/types/database";
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";
import MobileNav from "./MobileNav";
import AdminPaywall from "./AdminPaywall";
import SubscriptionBanner from "./SubscriptionBanner";
import PendingAccessBanner from "./PendingAccessBanner";
import { getSubscriptionStatus } from "@/lib/subscription";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    await supabase.from("profiles").insert({
      id: user.id,
      email: user.email ?? "",
      full_name: user.user_metadata?.full_name ?? null,
    });
    redirect("/onboarding");
  }

  const p = profile as Profile;
  if (!p.onboarding_complete) {
    redirect("/onboarding");
  }

  const [
    { data: activeMembershipsData },
    { data: pendingMembershipsData },
  ] = await Promise.all([
    supabase
      .from("tenant_memberships")
      .select("*, tenants(*)")
      .eq("user_id", user.id)
      .eq("status", "active"),
    supabase
      .from("tenant_memberships")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending"),
  ]);

  const activeMemberships = (activeMembershipsData ?? []) as (TenantMembership & {
    tenants: { id: string; name: string; slug: string; type: string };
  })[];

  const hasPendingAccess =
    ["coach", "official", "scorekeeper"].includes(p.role) &&
    activeMemberships.length === 0 &&
    (pendingMembershipsData?.length ?? 0) > 0;

  const defaultTenantId = p.default_tenant_id ?? activeMemberships[0]?.tenant_id;
  let subscriptionActive = true;
  if (defaultTenantId && ["league_admin", "school_admin"].includes(p.role)) {
    subscriptionActive = await getSubscriptionStatus(defaultTenantId);
  }

  const isAdmin = ["league_admin", "school_admin"].includes(p.role);

  return (
    <div className="flex min-h-screen bg-slate-950">
      <DashboardSidebar profile={p} />
      <div className="flex flex-1 flex-col min-w-0">
        <DashboardHeader
          profile={p}
          memberships={activeMemberships}
          defaultTenantId={defaultTenantId}
        />
        {isAdmin && !subscriptionActive && <SubscriptionBanner />}
        <AdminPaywall isAdmin={isAdmin} subscriptionActive={subscriptionActive}>
          <main className="flex-1 p-6 pb-24 lg:pb-6">
            {hasPendingAccess && (
              <div className="mb-6">
                <PendingAccessBanner />
              </div>
            )}
            {children}
          </main>
        </AdminPaywall>
        <MobileNav profile={p} />
      </div>
    </div>
  );
}
