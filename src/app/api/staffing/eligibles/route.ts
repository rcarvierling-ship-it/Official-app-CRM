import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { getEligibleOfficials } from "@/lib/staffing/eligibles";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const gameId = searchParams.get("gameId");
  const tenantId = searchParams.get("tenantId");
  if (!gameId || !tenantId) {
    return NextResponse.json(
      { error: "gameId and tenantId required" },
      { status: 400 }
    );
  }

  const officials = await getEligibleOfficials(supabase, gameId, tenantId);
  return NextResponse.json({ officials });
}
