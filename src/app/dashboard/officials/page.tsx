import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";

export default async function OfficialsPage() {
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) redirect("/dashboard");

  const { data: officials } = await supabase
    .from("official_profiles")
    .select("user_id, cert_level, sports, phone")
    .eq("tenant_id", tenantId);

  const userIds = (officials ?? []).map((o) => o.user_id);
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id, full_name, email").in("id", userIds)
    : { data: [] };

  const profMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Officials</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Officials in your league/school
      </p>

      <div className="mt-6 space-y-4">
        {(officials ?? []).map((o) => {
          const p = profMap.get(o.user_id);
          return (
            <div
              key={o.user_id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="font-medium">{p?.full_name ?? p?.email ?? "Unknown"}</div>
              <div className="mt-1 flex flex-wrap gap-2 text-sm text-slate-600 dark:text-slate-400">
                {o.cert_level && <span>Cert: {o.cert_level}</span>}
                {o.sports?.length ? <span>Sports: {o.sports.join(", ")}</span> : null}
                {o.phone && <span>Phone: {o.phone}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {(!officials || officials.length === 0) && (
        <p className="mt-8 text-slate-600 dark:text-slate-400">
          No officials yet. Officials join via invite code.
        </p>
      )}
    </div>
  );
}
