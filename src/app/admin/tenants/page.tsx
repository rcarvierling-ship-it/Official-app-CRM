import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminTenantsPage() {
  const supabase = await createServiceClient();

  const { data: tenants } = await supabase
    .from("tenants")
    .select("id, name, type, slug, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold">Tenants</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        All leagues and schools
      </p>

      <div className="mt-6 space-y-2">
        {(tenants ?? []).map((t) => (
          <Link
            key={t.id}
            href={`/admin/tenants/${t.id}`}
            className="block rounded-xl border border-slate-700 bg-slate-800 p-4 dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="font-medium">{t.name}</div>
            <div className="text-sm text-slate-500">
              {t.type} • {t.slug} • {new Date(t.created_at).toLocaleDateString()}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
