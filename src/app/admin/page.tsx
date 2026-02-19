import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminPage() {
  const supabase = await createServiceClient();

  const { count: tenantsCount } = await supabase
    .from("tenants")
    .select("*", { count: "exact", head: true });

  const { count: usersCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const { data: recentTenants } = await supabase
    .from("tenants")
    .select("id, name, type, slug, created_at")
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <div>
      <h1 className="text-2xl font-bold">Super Admin</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Platform overview
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/tenants"
          className="rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="text-3xl font-bold text-mint-500">{tenantsCount ?? 0}</div>
          <div className="text-slate-600 dark:text-slate-400">Tenants</div>
        </Link>
        <Link
          href="/admin/users"
          className="rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="text-3xl font-bold text-mint-500">{usersCount ?? 0}</div>
          <div className="text-slate-600 dark:text-slate-400">Users</div>
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="font-semibold">Recent Tenants</h2>
        <div className="mt-4 space-y-2">
          {(recentTenants ?? []).map((t) => (
            <Link
              key={t.id}
              href={`/admin/tenants/${t.id}`}
              className="block rounded-lg border border-slate-700 bg-slate-800 p-3 dark:border-slate-700 dark:bg-slate-800"
            >
              <span className="font-medium">{t.name}</span>
              <span className="ml-2 text-sm text-slate-500">{t.type}</span>
              <span className="ml-2 text-sm text-slate-500">/public/{t.slug}/schedule</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
