import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { tenant_id, name, address, notes } = body;

  if (!tenant_id || !name) {
    return NextResponse.json(
      { error: "tenant_id and name required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("venues")
    .insert({ tenant_id, name, address: address ?? null, notes: notes ?? null })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
