import Link from "next/link";

export default function CoachDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Coach Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Schedule and game management</p>
      </div>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Quick actions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/schedule"
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 transition hover:border-mint-500/30"
          >
            <div className="text-2xl font-bold text-mint-500">📅</div>
            <div className="mt-2 font-medium text-white">Schedule</div>
            <div className="mt-1 text-sm text-slate-500">View upcoming games</div>
          </Link>
          <Link
            href="/dashboard/games"
            className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 transition hover:border-mint-500/30"
          >
            <div className="text-2xl font-bold text-mint-500">🏀</div>
            <div className="mt-2 font-medium text-white">Games</div>
            <div className="mt-1 text-sm text-slate-500">Game details and roster</div>
          </Link>
        </div>
      </section>
    </div>
  );
}
