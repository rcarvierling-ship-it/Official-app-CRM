import Link from "next/link";

export default function FanDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Fan Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">View public schedules</p>
      </div>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Explore
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/browse"
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 transition hover:border-mint-500/30"
          >
            <div className="text-2xl font-bold text-mint-500">🔍</div>
            <div className="mt-2 font-medium text-white">Browse Schedules</div>
            <div className="mt-1 text-sm text-slate-500">Find leagues and schools</div>
          </Link>
          <Link
            href="/dashboard/schedule"
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 transition hover:border-mint-500/30"
          >
            <div className="text-2xl font-bold text-mint-500">📅</div>
            <div className="mt-2 font-medium text-white">Schedule</div>
            <div className="mt-1 text-sm text-slate-500">View schedules for your org</div>
          </Link>
        </div>
      </section>
    </div>
  );
}
