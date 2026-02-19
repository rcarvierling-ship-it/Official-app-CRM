import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function BrowseSchedulesPage() {
  const supabase = await createServiceClient();

  const { data: tenants } = await supabase
    .from("tenants")
    .select("id, name, slug, type, primary_sport, mascot")
    .order("name");

  const leagues = (tenants ?? []).filter((t) => t.type === "league");
  const schools = (tenants ?? []).filter((t) => t.type === "school");

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Browse Schedules</h1>
      <p className="mt-1 text-slate-400">
        View public game schedules for leagues and schools
      </p>

      {tenants?.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800 p-8 text-center text-slate-400">
          No organizations with public schedules yet.
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {leagues.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Leagues</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {leagues.map((t) => (
                  <Link
                    key={t.id}
                    href={`/public/${t.slug}/schedule`}
                    className="rounded-xl border border-slate-700 bg-slate-800 p-4 transition hover:border-mint-500"
                  >
                    <div className="font-medium text-white">{t.name}</div>
                    {t.primary_sport && (
                      <div className="mt-1 text-sm text-slate-400">{t.primary_sport}</div>
                    )}
                    <div className="mt-2 text-sm text-mint-400">View schedule →</div>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {schools.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Schools</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {schools.map((t) => (
                  <Link
                    key={t.id}
                    href={`/public/${t.slug}/schedule`}
                    className="rounded-xl border border-slate-700 bg-slate-800 p-4 transition hover:border-mint-500"
                  >
                    <div className="font-medium text-white">{t.name}</div>
                    {t.mascot && (
                      <div className="mt-1 text-sm text-slate-400">{t.mascot}</div>
                    )}
                    <div className="mt-2 text-sm text-mint-400">View schedule →</div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
