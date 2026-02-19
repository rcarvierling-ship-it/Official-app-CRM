import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format } from "date-fns";

export default async function PublicGamePage({
  params,
}: {
  params: Promise<{ tenantSlug: string; gameId: string }>;
}) {
  const { tenantSlug, gameId } = await params;
  const supabase = await createServiceClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("id, name")
    .eq("slug", tenantSlug)
    .single();

  if (!tenant) notFound();

  const { data: game, error } = await supabase
    .from("games")
    .select(`
      id, sport, level, start_time, end_time, status,
      venues(name, address),
      home_team:teams!games_home_team_id_fkey(name),
      away_team:teams!games_away_team_id_fkey(name)
    `)
    .eq("id", gameId)
    .eq("tenant_id", tenant.id)
    .single();

  if (error || !game || game.status === "canceled") notFound();

  const ht = (game as unknown as { home_team: { name: string } | null }).home_team;
  const at = (game as unknown as { away_team: { name: string } | null }).away_team;
  const v = (game as unknown as { venues: { name: string; address: string | null } | null }).venues;

  return (
    <div className="min-h-screen bg-slate-950 p-6 dark:bg-slate-950">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/public/${tenantSlug}/schedule`}
          className="text-mint-400 hover:underline dark:text-amber-400"
        >
          ← Back to Schedule
        </Link>
        <h1 className="mt-4 text-2xl font-bold">
          {game.sport} {game.level && `(${game.level})`}
        </h1>
        <p className="mt-2 text-xl">
          {at?.name ?? "TBD"} @ {ht?.name ?? "TBD"}
        </p>
        <div className="mt-4 rounded-xl border border-slate-700 bg-slate-800 p-6">
          <p><strong>Date & Time:</strong> {format(new Date(game.start_time), "EEEE, MMMM d, yyyy 'at' h:mm a")}</p>
          {game.end_time && (
            <p><strong>End:</strong> {format(new Date(game.end_time), "h:mm a")}</p>
          )}
          <p><strong>Venue:</strong> {v?.name ?? "TBD"}</p>
          {v?.address && <p><strong>Address:</strong> {v.address}</p>}
          <p><strong>Status:</strong> {game.status}</p>
        </div>
      </div>
    </div>
  );
}
