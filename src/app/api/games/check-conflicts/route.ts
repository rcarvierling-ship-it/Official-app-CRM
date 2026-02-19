import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { tenantId, venueId, startTime, endTime, excludeGameId } = body;

  if (!tenantId || !venueId || !startTime) {
    return NextResponse.json(
      { error: "tenantId, venueId, startTime required" },
      { status: 400 }
    );
  }

  const start = new Date(startTime);
  const end = endTime ? new Date(endTime) : new Date(start.getTime() + 2 * 60 * 60 * 1000);

  let query = supabase
    .from("games")
    .select("id, start_time, end_time")
    .eq("tenant_id", tenantId)
    .eq("venue_id", venueId)
    .neq("status", "canceled");

  if (excludeGameId) {
    query = query.neq("id", excludeGameId);
  }

  const { data: games } = await query;

  const conflicts = (games ?? []).filter((g) => {
    const gStart = new Date(g.start_time);
    const gEnd = g.end_time ? new Date(g.end_time) : new Date(gStart.getTime() + 2 * 60 * 60 * 1000);
    return start < gEnd && end > gStart;
  });

  return NextResponse.json({ conflicts });
}
