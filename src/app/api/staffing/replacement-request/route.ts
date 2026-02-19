import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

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

  const { data: existing } = await supabase
    .from("replacement_requests")
    .select("id")
    .eq("game_id", gameId)
    .eq("status", "open")
    .single();

  if (existing) {
    return NextResponse.json({ id: existing.id, message: "Already open" });
  }

  const { data, error } = await supabase
    .from("replacement_requests")
    .insert({
      tenant_id: tenantId,
      game_id: gameId,
      status: "open",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: officials } = await supabase
    .from("official_profiles")
    .select("user_id")
    .eq("tenant_id", tenantId);

  for (const o of officials ?? []) {
    await supabase.from("notifications").insert({
      user_id: o.user_id,
      tenant_id: tenantId,
      type: "replacement_request",
      title: "Replacement Request",
      body: "An official spot has opened. Accept if interested.",
      read: false,
    });
  }

  return NextResponse.json(data);
}
