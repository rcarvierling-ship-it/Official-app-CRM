import type { SupabaseClient } from "@supabase/supabase-js";

export async function getEligibleOfficials(
  supabase: SupabaseClient,
  gameId: string,
  tenantId: string
): Promise<{ user_id: string; full_name: string }[]> {
  const { data: game } = await supabase
    .from("games")
    .select("start_time, end_time, required_cert_level")
    .eq("id", gameId)
    .single();

  if (!game) return [];

  const gameStart = new Date(game.start_time);
  const gameEnd = game.end_time
    ? new Date(game.end_time)
    : new Date(gameStart.getTime() + 2 * 60 * 60 * 1000);
  const dayOfWeek = gameStart.getDay();
  const dateStr = gameStart.toISOString().slice(0, 10);

  const { data: officials } = await supabase
    .from("official_profiles")
    .select("user_id, cert_level, sports")
    .eq("tenant_id", tenantId);

  if (!officials?.length) return [];

  const { data: existingAssignments } = await supabase
    .from("assignments")
    .select("official_user_id")
    .eq("game_id", gameId)
    .in("status", ["assigned", "accepted", "completed"]);

  const bookedIds = new Set((existingAssignments ?? []).map((a) => a.official_user_id));

  const { data: otherAssignments } = await supabase
    .from("assignments")
    .select("official_user_id, games!inner(start_time, end_time)")
    .eq("tenant_id", tenantId)
    .neq("game_id", gameId)
    .in("official_user_id", officials.map((o) => o.user_id))
    .in("status", ["assigned", "accepted", "completed"]);

  const { data: availability } = await supabase
    .from("official_availability")
    .select("user_id, type, day_of_week, date, is_available")
    .eq("tenant_id", tenantId)
    .in("user_id", officials.map((o) => o.user_id));

  const eligibles: { user_id: string; full_name: string }[] = [];

  for (const off of officials) {
    if (bookedIds.has(off.user_id)) continue;
    if (game.required_cert_level && off.cert_level !== game.required_cert_level) continue;

    const weeklyAvail = (availability ?? []).filter(
      (a) => a.user_id === off.user_id && a.type === "weekly" && a.day_of_week === dayOfWeek && a.is_available
    );
    const overrideAvail = (availability ?? []).filter(
      (a) => a.user_id === off.user_id && a.type === "override" && a.date === dateStr && a.is_available
    );
    const overrideBlock = (availability ?? []).filter(
      (a) => a.user_id === off.user_id && a.type === "override" && a.date === dateStr && !a.is_available
    );

    if (overrideBlock.length > 0) continue;
    if (overrideAvail.length === 0 && weeklyAvail.length === 0) continue;

    const overlap = (otherAssignments ?? []).filter((oa) => {
      if (oa.official_user_id !== off.user_id) return false;
      const g = (oa as unknown as { games: { start_time: string; end_time: string | null } }).games;
      if (!g) return false;
      const gStart = new Date(g.start_time);
      const gEnd = g.end_time ? new Date(g.end_time) : new Date(gStart.getTime() + 2 * 60 * 60 * 1000);
      return gameStart < gEnd && gameEnd > gStart;
    });
    if (overlap.length > 0) continue;

    const { data: prof } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", off.user_id)
      .single();

    eligibles.push({
      user_id: off.user_id,
      full_name: prof?.full_name ?? "Official",
    });
  }

  return eligibles;
}
