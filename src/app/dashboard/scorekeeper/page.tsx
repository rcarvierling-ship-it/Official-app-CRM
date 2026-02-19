import Link from "next/link";

export default function ScorekeeperDashboardPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Scorekeeper Dashboard</h1>
      <p className="mt-1 text-slate-400">View schedule and score games</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/schedule"
          className="rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-sm transition hover:border-mint-500 dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="text-3xl">📅</div>
          <div className="font-medium">Schedule</div>
          <div className="text-sm text-slate-400">View upcoming games</div>
        </Link>
        <Link
          href="/dashboard/games"
          className="rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-sm transition hover:border-mint-500 dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="text-3xl">📊</div>
          <div className="font-medium">Games</div>
          <div className="text-sm text-slate-400">Game details and scoring</div>
        </Link>
      </div>
    </div>
  );
}
