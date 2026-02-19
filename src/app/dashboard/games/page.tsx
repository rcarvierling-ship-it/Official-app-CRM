import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";
import Link from "next/link";
import { format } from "date-fns";
import { DataTable, DataTableHeader, DataTableRow, Badge } from "../components/DataTable";

export default async function GamesPage() {
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/30 p-8 text-center">
        <h1 className="text-xl font-bold text-white">Games</h1>
        <p className="mt-2 text-slate-400">No tenant selected.</p>
      </div>
    );
  }

  const { data: games } = await supabase
    .from("games")
    .select(`
      id, sport, level, start_time, status,
      venues(name),
      home_team:teams!games_home_team_id_fkey(name),
      away_team:teams!games_away_team_id_fkey(name)
    `)
    .eq("tenant_id", tenantId)
    .order("start_time", { ascending: false });

  const list = (games ?? []).map((g: Record<string, unknown>) => {
    const v = g.venues as { name: string } | null;
    const ht = g.home_team as { name: string } | null;
    const at = g.away_team as { name: string } | null;
    return {
      id: g.id as string,
      sport: g.sport as string,
      level: g.level as string | null,
      start_time: g.start_time as string,
      status: g.status as string,
      venue: v?.name ?? "TBD",
      home_team: ht?.name ?? "TBD",
      away_team: at?.name ?? "TBD",
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Games</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage games
          </p>
        </div>
        <Link
          href="/dashboard/games/new"
          className="rounded-md bg-mint-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-mint-400"
        >
          + Add game
        </Link>
      </div>

      <DataTable>
        <DataTableHeader>
          <span className="text-sm font-medium text-slate-300">
            {list.length} game{list.length !== 1 ? "s" : ""}
          </span>
        </DataTableHeader>
        {list.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-slate-500">
            No games yet.{" "}
            <Link href="/dashboard/games/new" className="text-mint-400 hover:underline">
              Create your first game
            </Link>
          </div>
        ) : (
          list.map((g) => (
            <DataTableRow key={g.id} href={`/dashboard/games/${g.id}`}>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-white">{g.away_team} @ {g.home_team}</p>
                <p className="text-xs text-slate-500">
                  {g.sport} {g.level && `• ${g.level}`} • {g.venue}
                </p>
              </div>
              <p className="text-sm text-slate-300">
                {format(new Date(g.start_time), "EEE, MMM d")}
              </p>
              <p className="text-xs text-slate-500">
                {format(new Date(g.start_time), "h:mm a")}
              </p>
              <Badge
                variant={
                  g.status === "canceled" ? "muted" : g.status === "final" ? "success" : "default"
                }
              >
                {g.status}
              </Badge>
            </DataTableRow>
          ))
        )}
      </DataTable>
    </div>
  );
}
