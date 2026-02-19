import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";
import GameForm from "../GameForm";

export default async function NewGamePage() {
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) redirect("/dashboard");

  const [{ data: venues }, { data: teams }] = await Promise.all([
    supabase.from("venues").select("id, name").eq("tenant_id", tenantId),
    supabase.from("teams").select("id, name").eq("tenant_id", tenantId),
  ]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">New Game</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Create a new game and check for venue conflicts
      </p>
      <GameForm
        tenantId={tenantId}
        venues={venues ?? []}
        teams={teams ?? []}
      />
    </div>
  );
}
