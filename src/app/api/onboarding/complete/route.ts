import { createServiceClient } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { getDashboardForRole } from "@/lib/role-dashboard";
import { NextRequest, NextResponse } from "next/server";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: NextRequest) {
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    role,
    tenantName,
    primarySport,
    mascot,
    timezone,
    joinMethod,
    inviteCode,
    orgSlug,
    fullName,
    phone,
    certLevel,
    primarySports,
  } = body;

  if (!role) {
    return NextResponse.json({ error: "Role required" }, { status: 400 });
  }

  let tenantId: string | null = null;
  let redirectTo: string | null = null;
  const supabase = await createServiceClient();

  // League or School Admin: Create tenant
  if (role === "league_admin" || role === "school_admin") {
    if (!tenantName?.trim()) {
      return NextResponse.json(
        { error: "Organization name required" },
        { status: 400 }
      );
    }
    const slug = slugify(tenantName) || `tenant-${Date.now()}`;
    const { data: newTenant, error: tenantErr } = await supabase
      .from("tenants")
      .insert({
        type: role === "league_admin" ? "league" : "school",
        name: tenantName.trim(),
        slug,
        timezone: timezone || "America/New_York",
        primary_sport: primarySport || null,
        mascot: mascot?.trim() || null,
      })
      .select("id")
      .single();

    if (tenantErr) {
      return NextResponse.json(
        { error: tenantErr.message },
        { status: 500 }
      );
    }
    tenantId = newTenant?.id ?? null;

    if (tenantId) {
      await supabase.from("tenant_memberships").insert({
        tenant_id: tenantId,
        user_id: user.id,
        role,
        status: "active",
      });
    }
    redirectTo = getDashboardForRole(role);
  }
  // Coach / Official / Scorekeeper: Join via invite or request access
  else if (["coach", "official", "scorekeeper"].includes(role)) {
    if (joinMethod === "invite" && inviteCode?.trim()) {
      const { data: invite } = await supabase
        .from("tenant_invites")
        .select("tenant_id")
        .eq("token", inviteCode.trim())
        .gt("expires_at", new Date().toISOString())
        .single();

      if (!invite) {
        return NextResponse.json(
          { error: "Invalid or expired invite code" },
          { status: 400 }
        );
      }
      tenantId = invite.tenant_id;
      await supabase.from("tenant_memberships").insert({
        tenant_id: tenantId,
        user_id: user.id,
        role,
        status: "active",
      });
    } else if (joinMethod === "request" && orgSlug?.trim()) {
      const slug = slugify(orgSlug);
      const search = orgSlug.trim();
      let found: { id: string } | null = null;

      const { data: bySlug } = await supabase
        .from("tenants")
        .select("id")
        .eq("slug", slug)
        .limit(1)
        .single();
      if (bySlug) found = bySlug;

      if (!found) {
        const { data: byName } = await supabase
          .from("tenants")
          .select("id")
          .ilike("name", `%${search}%`)
          .limit(1)
          .single();
        if (byName) found = byName;
      }

      if (!found) {
        return NextResponse.json(
          { error: "Organization not found. Check the name or slug." },
          { status: 400 }
        );
      }
      tenantId = found.id;

      const { error: memErr } = await supabase.from("tenant_memberships").upsert(
        {
          tenant_id: tenantId,
          user_id: user.id,
          role,
          status: "pending",
        },
        { onConflict: "tenant_id,user_id" }
      );

      if (memErr) {
        return NextResponse.json(
          { error: memErr.message },
          { status: 500 }
        );
      }
    }
    redirectTo = getDashboardForRole(role);
  }
  // Fan: no tenant
  else if (role === "fan") {
    redirectTo = getDashboardForRole(role);
  }

  // Create official profile when official has a tenant
  if (role === "official" && tenantId) {
    await supabase.from("official_profiles").upsert(
      {
        tenant_id: tenantId,
        user_id: user.id,
        cert_level: certLevel?.trim() || null,
        sports: Array.isArray(primarySports) ? primarySports : [],
        phone: phone?.trim() || null,
      },
      { onConflict: "tenant_id,user_id" }
    );
  }

  const { error: profileErr } = await client
    .from("profiles")
    .update({
      full_name: fullName?.trim() || null,
      role,
      onboarding_complete: true,
      default_tenant_id: tenantId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (profileErr) {
    return NextResponse.json(
      { error: profileErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    tenantId,
    redirect: redirectTo ?? getDashboardForRole(role),
  });
}
