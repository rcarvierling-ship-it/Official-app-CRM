import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";
import TeamForm from "./TeamForm";

export default async function TeamsPage() {
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) redirect("/dashboard");

  const { data: teams } = await supabase
    .from("teams")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("name");

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Teams</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Manage teams
      </p>

      <TeamForm tenantId={tenantId} />

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {(teams ?? []).map((t) => (
          <div
            key={t.id}
            className="rounded-xl border border-slate-700 bg-slate-800 p-4"
          >
            <div className="font-medium">{t.name}</div>
            {t.level && (
              <div className="text-sm text-slate-600 dark:text-slate-400">{t.level}</div>
            )}
            <TeamForm tenantId={tenantId} team={t} />
          </div>
        ))}
      </div>
    </div>
  );
}
