import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format } from "date-fns";

export default async function PublicSchedulePage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const supabase = await createServiceClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id, name")
    .eq("slug", tenantSlug)
    .single();

  if (!tenant) notFound();

  const { data: games } = await supabase
    .from("games")
    .select(`
      id, sport, level, start_time, status,
      venues(name, address),
      home_team:teams!games_home_team_id_fkey(name),
      away_team:teams!games_away_team_id_fkey(name)
    `)
    .eq("tenant_id", tenant.id)
    .neq("status", "canceled")
    .order("start_time", { ascending: true });

  return (
    <div className="min-h-screen bg-slate-950 p-6 dark:bg-slate-950">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold">{tenant.name} Schedule</h1>
        <p className="mt-1 text-slate-400">
          Public game schedule
        </p>

        <div className="mt-6 space-y-4">
          {(games ?? []).map((g) => {
            const ht = (g as unknown as { home_team: { name: string } | null }).home_team;
            const at = (g as unknown as { away_team: { name: string } | null }).away_team;
            const v = (g as unknown as { venues: { name: string; address: string | null } | null }).venues;

            return (
              <Link
                key={g.id}
                href={`/public/${tenantSlug}/games/${g.id}`}
                className="block rounded-xl border border-slate-700 bg-slate-800 p-4 shadow-sm transition hover:border-mint-500"
              >
                <div className="font-medium">
                  {g.sport} {g.level && `(${g.level})`}
                </div>
                <div className="mt-2 text-lg">
                  {at?.name ?? "TBD"} @ {ht?.name ?? "TBD"}
                </div>
                <div className="mt-1 flex justify-between text-sm text-slate-400">
                  <span>{v?.name ?? "TBD"}</span>
                  <span>{format(new Date(g.start_time), "MMM d, yyyy h:mm a")}</span>
                </div>
              </Link>
            );
          })}
        </div>

        {(!games || games.length === 0) && (
          <p className="mt-8 text-slate-400">
            No games scheduled.
          </p>
        )}
      </div>
    </div>
  );
}
