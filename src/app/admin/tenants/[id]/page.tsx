import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminTenantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServiceClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", id)
    .single();

  if (!tenant) notFound();

  const [{ count: membersCount }, { count: gamesCount }] = await Promise.all([
    supabase
      .from("tenant_memberships")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", id),
    supabase
      .from("games")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", id),
  ]);

  const { data: members } = await supabase
    .from("tenant_memberships")
    .select("user_id, role, status")
    .eq("tenant_id", id);

  const userIds = [...new Set((members ?? []).map((m) => m.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id, full_name, email").in("id", userIds)
    : { data: [] };

  const profMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  return (
    <div>
      <Link href="/admin/tenants" className="text-mint-600 hover:underline dark:text-mint-400">
        ← Tenants
      </Link>
      <h1 className="mt-4 text-2xl font-bold">{tenant.name}</h1>
      <p className="text-slate-600 dark:text-slate-400">
        {tenant.type} • {tenant.slug}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-800 p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="text-2xl font-bold">{membersCount ?? 0}</div>
          <div>Members</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-800 p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="text-2xl font-bold">{gamesCount ?? 0}</div>
          <div>Games</div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-semibold">Members</h2>
        <div className="mt-4 space-y-2">
          {(members ?? []).map((m) => {
            const p = profMap.get(m.user_id);
            return (
              <div
                key={m.user_id}
                className="rounded-lg border border-slate-200 bg-slate-800 p-3 dark:border-slate-700 dark:bg-slate-800"
              >
                {p?.full_name ?? p?.email ?? m.user_id} • {m.role} • {m.status}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <Link
          href={`/public/${tenant.slug}/schedule`}
          className="text-mint-600 hover:underline dark:text-mint-400"
        >
          View public schedule →
        </Link>
      </div>
    </div>
  );
}
