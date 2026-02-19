import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { gameId, tenantId, officialUserId } = body;

  if (!gameId || !tenantId || !officialUserId) {
    return NextResponse.json(
      { error: "gameId, tenantId, officialUserId required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("assignments")
    .insert({
      tenant_id: tenantId,
      game_id: gameId,
      official_user_id: officialUserId,
      status: "assigned",
      pay_rate_cents: 0,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("notifications").insert({
    user_id: officialUserId,
    tenant_id: tenantId,
    type: "assignment",
    title: "New Assignment",
    body: `You have been assigned to a game.`,
    read: false,
  });

  return NextResponse.json(data);
}
