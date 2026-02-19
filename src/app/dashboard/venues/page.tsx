import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";
import Link from "next/link";
import VenueForm from "./VenueForm";

export default async function VenuesPage() {
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) redirect("/dashboard");

  const { data: venues } = await supabase
    .from("venues")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("name");

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Venues</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Manage game venues
      </p>

      <VenueForm tenantId={tenantId} />

      <div className="mt-8 space-y-4">
        {(venues ?? []).map((v) => (
          <div
            key={v.id}
            className="rounded-xl border border-slate-700 bg-slate-800 p-4"
          >
            <div className="font-medium">{v.name}</div>
            {v.address && (
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {v.address}
              </div>
            )}
            <VenueForm tenantId={tenantId} venue={v} />
          </div>
        ))}
      </div>
    </div>
  );
}
