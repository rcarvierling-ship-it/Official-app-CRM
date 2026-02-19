import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { getEligibleOfficials } from "@/lib/staffing/eligibles";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { gameId, tenantId } = body;

  if (!gameId || !tenantId) {
    return NextResponse.json(
      { error: "gameId and tenantId required" },
      { status: 400 }
    );
  }

  const officials = await getEligibleOfficials(supabase, gameId, tenantId);

  const { data: game } = await supabase
    .from("games")
    .select("required_officials")
    .eq("id", gameId)
    .single();

  const required = game?.required_officials ?? 2;
  const { data: existing } = await supabase
    .from("assignments")
    .select("id")
    .eq("game_id", gameId)
    .in("status", ["assigned", "accepted", "completed"]);

  const filled = existing?.length ?? 0;
  const toAssign = Math.min(required - filled, officials?.length ?? 0);

  for (let i = 0; i < toAssign && officials[i]; i++) {
    await supabase.from("assignments").insert({
      tenant_id: tenantId,
      game_id: gameId,
      official_user_id: officials[i].user_id,
      status: "assigned",
      pay_rate_cents: 0,
    });
    await supabase.from("notifications").insert({
      user_id: officials[i].user_id,
      tenant_id: tenantId,
      type: "assignment",
      title: "New Assignment",
      body: "You have been assigned to a game.",
      read: false,
    });
  }

  return NextResponse.json({ assigned: toAssign });
}
