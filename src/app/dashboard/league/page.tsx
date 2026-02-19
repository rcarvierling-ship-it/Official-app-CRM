import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format } from "date-fns";
import FirstTimeChecklist from "../FirstTimeChecklist";
import StatCard from "../components/StatCard";
import { DataTable, DataTableHeader, DataTableRow, Badge } from "../components/DataTable";

export default async function LeagueDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("default_tenant_id")
    .eq("id", user.id)
    .single();

  const tenantId = profile?.default_tenant_id;
  if (!tenantId) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/30 p-8 text-center">
        <h1 className="text-xl font-bold text-white">League Dashboard</h1>
        <p className="mt-2 text-slate-400">
          No league selected. Complete onboarding or select a league.
        </p>
      </div>
    );
  }

  const { data: tenant } = await supabase
    .from("tenants")
    .select("name, primary_sport")
    .eq("id", tenantId)
    .single();

  const [
    { count: gamesCount },
    { count: officialsCount },
    { count: venuesCount },
    { data: upcomingGames },
  ] = await Promise.all([
    supabase.from("games").select("*", { count: "exact", head: true }).eq("tenant_id", tenantId).neq("status", "canceled"),
    supabase.from("official_profiles").select("*", { count: "exact", head: true }).eq("tenant_id", tenantId),
    supabase.from("venues").select("*", { count: "exact", head: true }).eq("tenant_id", tenantId),
    supabase
      .from("games")
      .select(`
        id, sport, level, start_time, status,
        venues(name),
        home_team:teams!games_home_team_id_fkey(name),
        away_team:teams!games_away_team_id_fkey(name)
      `)
      .eq("tenant_id", tenantId)
      .neq("status", "canceled")
      .gte("start_time", new Date().toISOString())
      .order("start_time", { ascending: true })
      .limit(5),
  ]);

  const gameRows = (upcomingGames ?? []).map((g: Record<string, unknown>) => {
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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">{tenant?.name ?? "League"}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {tenant?.primary_sport ?? "Sports"} • League Operations
        </p>
      </div>

      <FirstTimeChecklist
        title="Setup checklist"
        items={[
          { label: "Add venue", href: "/dashboard/venues", done: (venuesCount ?? 0) > 0 },
          { label: "Create first game", href: "/dashboard/games/new", done: (gamesCount ?? 0) > 0 },
          { label: "Invite officials", href: "/dashboard/officials", done: (officialsCount ?? 0) > 0 },
        ]}
      />

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Overview
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Games" value={gamesCount ?? 0} href="/dashboard/games" />
          <StatCard label="Officials" value={officialsCount ?? 0} href="/dashboard/officials" />
          <StatCard label="Venues" value={venuesCount ?? 0} href="/dashboard/venues" />
          <StatCard
            label="Staffing"
            value="—"
            href="/dashboard/staffing"
            subtext="Manage assignments"
          />
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Upcoming Games
          </h2>
          <Link
            href="/dashboard/schedule"
            className="text-sm font-medium text-mint-400 hover:text-mint-300"
          >
            View all →
          </Link>
        </div>
        <DataTable>
          <DataTableHeader>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">Next 5 games</span>
              <Link
                href="/dashboard/games/new"
                className="rounded-md bg-mint-500 px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-mint-400"
              >
                + Add game
              </Link>
            </div>
          </DataTableHeader>
          {gameRows.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-500">
              No upcoming games.
              <Link href="/dashboard/games/new" className="ml-1 text-mint-400 hover:underline">
                Schedule one →
              </Link>
            </div>
          ) : (
            gameRows.map((g) => (
              <DataTableRow key={g.id} href={`/dashboard/games/${g.id}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">
                    {g.away_team} @ {g.home_team}
                  </p>
                  <p className="text-xs text-slate-500">
                    {g.sport} {g.level && `• ${g.level}`} • {g.venue}
                  </p>
                </div>
                <div className=" shrink-0 text-right">
                  <p className="text-sm text-slate-300">
                    {format(new Date(g.start_time), "EEE, MMM d")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {format(new Date(g.start_time), "h:mm a")}
                  </p>
                </div>
                <Badge variant={g.status === "scheduled" ? "default" : "success"}>
                  {g.status.replace("_", " ")}
                </Badge>
              </DataTableRow>
            ))
          )}
        </DataTable>
      </section>
    </div>
  );
}
