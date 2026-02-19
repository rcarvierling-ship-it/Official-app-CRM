import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";
import Link from "next/link";
import { format } from "date-fns";
import { DataTable, DataTableHeader, DataTableRow, Badge } from "../components/DataTable";

export default async function StaffingPage() {
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) redirect("/dashboard");

  const { data: games } = await supabase
    .from("games")
    .select(`
      id, sport, level, start_time, required_officials,
      venues(name),
      home_team:teams!games_home_team_id_fkey(name),
      away_team:teams!games_away_team_id_fkey(name)
    `)
    .eq("tenant_id", tenantId)
    .neq("status", "canceled")
    .order("start_time", { ascending: true });

  const gameIds = (games ?? []).map((g) => g.id);
  const { data: assignments } = gameIds.length
    ? await supabase
        .from("assignments")
        .select("game_id, status")
        .in("game_id", gameIds)
        .in("status", ["assigned", "accepted", "completed"])
    : { data: [] };

  const countByGame = new Map<string, number>();
  for (const a of assignments ?? []) {
    countByGame.set(a.game_id, (countByGame.get(a.game_id) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Staffing</h1>
        <p className="mt-1 text-sm text-slate-500">
          Official assignments by game
        </p>
      </div>

      <DataTable>
        <DataTableHeader>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Games</span>
            <span className="text-xs text-slate-500">
              {games?.length ?? 0} total • {games?.filter((g) => (countByGame.get(g.id) ?? 0) >= (g.required_officials ?? 2)).length ?? 0} fully staffed
            </span>
          </div>
        </DataTableHeader>
        {(games ?? []).length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-slate-500">
            No games. <Link href="/dashboard/games/new" className="text-mint-400 hover:underline">Add a game</Link>
          </div>
        ) : (
          (games ?? []).map((g) => {
            const filled = countByGame.get(g.id) ?? 0;
            const required = g.required_officials ?? 2;
            const status =
              filled >= required ? "fully_staffed" : filled > 0 ? "partially_staffed" : "unstaffed";
            const ht = (g as unknown as { home_team: { name: string } | null }).home_team;
            const at = (g as unknown as { away_team: { name: string } | null }).away_team;
            const v = (g as unknown as { venues: { name: string } | null }).venues;

            return (
              <DataTableRow key={g.id} href={`/dashboard/games/${g.id}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">
                    {at?.name ?? "TBD"} @ {ht?.name ?? "TBD"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {g.sport} {g.level && `• ${g.level}`} • {v?.name ?? "TBD"}
                  </p>
                </div>
                <p className="text-sm text-slate-300">
                  {format(new Date(g.start_time), "EEE, MMM d")}
                </p>
                <p className="text-sm text-slate-400">
                  {filled}/{required}
                </p>
                <Badge
                  variant={
                    status === "fully_staffed" ? "success" : status === "partially_staffed" ? "warning" : "muted"
                  }
                >
                  {status.replace("_", " ")}
                </Badge>
              </DataTableRow>
            );
          })
        )}
      </DataTable>
    </div>
  );
}
