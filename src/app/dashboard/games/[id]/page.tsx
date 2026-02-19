import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/get-tenant";
import Link from "next/link";
import { format } from "date-fns";
import GameForm from "../GameForm";
import StaffingSection from "./StaffingSection";

export default async function GameDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tenantId = await getCurrentTenantId();
  const supabase = await createClient();

  if (!tenantId) redirect("/dashboard");

  const { data: game, error } = await supabase
    .from("games")
    .select("*")
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .single();

  if (error || !game) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: venues }, { data: teams }, { data: profile }] = await Promise.all([
    supabase.from("venues").select("id, name").eq("tenant_id", tenantId),
    supabase.from("teams").select("id, name").eq("tenant_id", tenantId),
    user ? supabase.from("profiles").select("role").eq("id", user.id).single() : { data: null },
  ]);

  const isAdmin = ["league_admin", "school_admin"].includes(profile?.role ?? "");

  const homeTeam = teams?.find((t) => t.id === game.home_team_id);
  const awayTeam = teams?.find((t) => t.id === game.away_team_id);
  const venue = venues?.find((v) => v.id === game.venue_id);

  return (
    <div className="p-6">
      <Link href="/dashboard/games" className="text-mint-400 hover:underline">
        ← Back to Games
      </Link>
      <h1 className="mt-4 text-2xl font-bold">
        {game.sport} {game.level && `(${game.level})`}
      </h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        {awayTeam?.name ?? "TBD"} @ {homeTeam?.name ?? "TBD"}
      </p>
      <p className="text-sm text-slate-500">
        {venue?.name ?? "TBD"} • {format(new Date(game.start_time), "MMM d, yyyy h:mm a")}
      </p>

      {isAdmin && (
        <>
          <div className="mt-8">
            <h2 className="text-lg font-semibold">Edit Game</h2>
            <GameForm
              tenantId={tenantId}
              venues={venues ?? []}
              teams={teams ?? []}
              game={{
                id: game.id,
                sport: game.sport,
                level: game.level,
                home_team_id: game.home_team_id,
                away_team_id: game.away_team_id,
                venue_id: game.venue_id,
                start_time: game.start_time,
                end_time: game.end_time,
                required_officials: game.required_officials,
              }}
            />
          </div>
          <StaffingSection gameId={game.id} tenantId={tenantId} requiredOfficials={game.required_officials} />
        </>
      )}
    </div>
  );
}
