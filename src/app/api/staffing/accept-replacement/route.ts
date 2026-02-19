import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { replacementRequestId, gameId, tenantId } = body;

  if (!replacementRequestId || !gameId || !tenantId) {
    return NextResponse.json(
      { error: "replacementRequestId, gameId, tenantId required" },
      { status: 400 }
    );
  }

  const { data: req } = await supabase
    .from("replacement_requests")
    .select("id, status")
    .eq("id", replacementRequestId)
    .eq("game_id", gameId)
    .eq("tenant_id", tenantId)
    .single();

  if (!req || req.status !== "open") {
    return NextResponse.json(
      { error: "Replacement request not open" },
      { status: 400 }
    );
  }

  const { error: assignErr } = await supabase.from("assignments").insert({
    tenant_id: tenantId,
    game_id: gameId,
    official_user_id: user.id,
    status: "assigned",
    pay_rate_cents: 0,
  });

  if (assignErr) {
    return NextResponse.json({ error: assignErr.message }, { status: 500 });
  }

  await supabase
    .from("replacement_requests")
    .update({ status: "filled", updated_at: new Date().toISOString() })
    .eq("id", replacementRequestId);

  return NextResponse.json({ success: true });
}
