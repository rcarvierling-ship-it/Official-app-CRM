import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { range_start, range_end } = body;

  if (!range_start || !range_end) {
    return NextResponse.json(
      { error: "range_start and range_end required" },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("default_tenant_id")
    .eq("id", user.id)
    .single();

  const tenantId = profile?.default_tenant_id;
  if (!tenantId) {
    return NextResponse.json(
      { error: "No tenant selected" },
      { status: 400 }
    );
  }

  const { data: gamesInRange } = await supabase
    .from("games")
    .select("id")
    .eq("tenant_id", tenantId)
    .gte("start_time", range_start)
    .lte("start_time", range_end + "T23:59:59");

  const gameIds = (gamesInRange ?? []).map((g) => g.id);
  if (gameIds.length === 0) {
    return NextResponse.json({ csv: "Date,Sport,Official,Pay (cents),Pay ($)\n" });
  }

  const { data: assignments } = await supabase
    .from("assignments")
    .select(`
      official_user_id, pay_rate_cents, status,
      games(start_time, sport)
    `)
    .eq("tenant_id", tenantId)
    .eq("status", "completed")
    .in("game_id", gameIds);

  const userIds = [...new Set((assignments ?? []).map((a) => a.official_user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id, full_name, email").in("id", userIds)
    : { data: [] };

  const profMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  const rows: string[][] = [
    ["Date", "Sport", "Official", "Pay (cents)", "Pay ($)"],
    ...(assignments ?? []).map((a) => {
      const g = (a as unknown as { games: { start_time: string; sport: string } | null }).games;
      const p = profMap.get(a.official_user_id);
      const date = g?.start_time ? new Date(g.start_time).toISOString().slice(0, 10) : "";
      const payCents = a.pay_rate_cents ?? 0;
      const payDollars = (payCents / 100).toFixed(2);
      return [
        date,
        g?.sport ?? "",
        p?.full_name ?? p?.email ?? "",
        String(payCents),
        payDollars,
      ];
    }),
  ];

  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");

  return NextResponse.json({ csv });
}
