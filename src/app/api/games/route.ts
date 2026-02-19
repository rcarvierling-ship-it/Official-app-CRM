import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const {
    tenant_id,
    sport,
    level,
    home_team_id,
    away_team_id,
    venue_id,
    start_time,
    end_time,
    required_officials,
  } = body;

  if (!tenant_id || !sport || !start_time) {
    return NextResponse.json(
      { error: "tenant_id, sport, and start_time required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("games")
    .insert({
      tenant_id,
      sport,
      level: level ?? null,
      home_team_id: home_team_id ?? null,
      away_team_id: away_team_id ?? null,
      venue_id: venue_id ?? null,
      start_time,
      end_time: end_time ?? null,
      required_officials: required_officials ?? 2,
      status: "scheduled",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}
