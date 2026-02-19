import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import FirstTimeChecklist from "../FirstTimeChecklist";

export default async function OfficialDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const memberships = await supabase
    .from("tenant_memberships")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("status", "active");
  const tenantIds = (memberships.data ?? []).map((m) => m.tenant_id);

  let hasAvailability = false;
  let hasAssignments = false;
  if (tenantIds.length > 0) {
    const [availRes, assignRes] = await Promise.all([
      supabase.from("official_availability").select("id").eq("user_id", user.id).limit(1),
      supabase.from("assignments").select("id").eq("official_user_id", user.id).limit(1),
    ]);
    hasAvailability = (availRes.data?.length ?? 0) > 0;
    hasAssignments = (assignRes.data?.length ?? 0) > 0;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Official Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Manage availability and assignments</p>
      </div>

      <FirstTimeChecklist
        title="Get started"
        items={[
          { label: "Set availability", href: "/dashboard/availability", done: hasAvailability },
          { label: "View open games", href: "/dashboard/schedule", done: hasAssignments },
        ]}
      />

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Quick actions
        </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/availability"
          className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 transition hover:border-mint-500/30"
        >
          <div className="text-2xl font-bold text-mint-500">📆</div>
          <div className="mt-2 font-medium text-white">My Availability</div>
          <div className="mt-1 text-sm text-slate-500">Set weekly availability and overrides</div>
        </Link>
        <Link
          href="/dashboard/assignments"
          className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 transition hover:border-mint-500/30"
        >
          <div className="text-2xl font-bold text-mint-500">✓</div>
          <div className="mt-2 font-medium text-white">My Assignments</div>
          <div className="mt-1 text-sm text-slate-500">Accept or decline assignments</div>
        </Link>
      </div>
      </section>
    </div>
  );
}
