"use client";

import { useState, useCallback } from "react";

const TEAMS = [
  { name: "Home Team", short: "HOM" },
  { name: "Away Team", short: "AWY" },
];

export default function InteractiveScoreboard() {
  const [scores, setScores] = useState([0, 0]);
  const [period, setPeriod] = useState(1);
  const [time, setTime] = useState("5:42");
  const [lastScored, setLastScored] = useState<number | null>(null);

  const addPoints = useCallback((teamIndex: number, points: number) => {
    setScores((prev) => {
      const next = [...prev];
      next[teamIndex] += points;
      return next;
    });
    setLastScored(teamIndex);
    setTimeout(() => setLastScored(null), 400);
  }, []);

  return (
    <section className="border-t border-white/[0.06] px-4 py-24">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center text-2xl font-bold text-white md:text-3xl">
          Try the live scoreboard
        </h2>
        <p className="mt-2 text-center text-slate-400">
          Tap to add points — see how games feel in real time
        </p>

        <div className="mt-12 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-2xl backdrop-blur-xl transition-shadow duration-300 hover:shadow-mint-500/5 hover:border-white/[0.12] sm:p-8">
          {/* Period & Time */}
          <div className="mb-6 flex items-center justify-between">
            <div className="rounded-lg bg-white/[0.04] px-4 py-2">
              <span className="text-sm text-slate-400">Period</span>
              <div className="text-xl font-bold text-mint-400">{period}</div>
            </div>
            <div className="rounded-lg bg-white/[0.04] px-6 py-3 font-mono text-2xl font-bold text-white tabular-nums">
              {time}
            </div>
          </div>

          {/* Teams & Scores */}
          <div className="space-y-4">
            {TEAMS.map((team, i) => (
              <div
                key={i}
                className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 transition-all duration-300 ${
                  lastScored === i
                    ? "scale-[1.02] border-mint-500 bg-mint-500/10 shadow-lg shadow-mint-500/20"
                    : "border-white/[0.06] bg-white/[0.03] hover:scale-[1.01] hover:border-white/[0.12] hover:bg-white/[0.05]"
                }`}
                onClick={() => addPoints(i, 2)}
              >
                <span className="font-semibold text-white">{team.name}</span>
                <span className="text-3xl font-bold tabular-nums text-mint-400 md:text-4xl">
                  {scores[i]}
                </span>
              </div>
            ))}
          </div>

          {/* Point buttons */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {TEAMS.map((team, i) => (
              <div key={i} className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addPoints(i, 2);
                  }}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-mint-500/50 hover:text-mint-400"
                >
                  {team.short} +2
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addPoints(i, 3);
                  }}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-mint-500/50 hover:text-mint-400"
                >
                  {team.short} +3
                </button>
              </div>
            ))}
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Or tap a team row to add 2 points
          </p>
        </div>
      </div>
    </section>
  );
}
