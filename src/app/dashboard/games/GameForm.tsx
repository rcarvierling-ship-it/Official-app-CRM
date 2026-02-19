"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface GameFormProps {
  tenantId: string;
  venues: { id: string; name: string }[];
  teams: { id: string; name: string }[];
  game?: {
    id: string;
    sport: string;
    level: string | null;
    home_team_id: string | null;
    away_team_id: string | null;
    venue_id: string | null;
    start_time: string;
    end_time: string | null;
    required_officials: number;
  };
}

export default function GameForm({
  tenantId,
  venues,
  teams,
  game,
}: GameFormProps) {
  const [sport, setSport] = useState(game?.sport ?? "Basketball");
  const [level, setLevel] = useState(game?.level ?? "");
  const [homeTeamId, setHomeTeamId] = useState(game?.home_team_id ?? "");
  const [awayTeamId, setAwayTeamId] = useState(game?.away_team_id ?? "");
  const [venueId, setVenueId] = useState(game?.venue_id ?? "");
  const [startTime, setStartTime] = useState(
    game?.start_time
      ? new Date(game.start_time).toISOString().slice(0, 16)
      : ""
  );
  const [endTime, setEndTime] = useState(
    game?.end_time
      ? new Date(game.end_time).toISOString().slice(0, 16)
      : ""
  );
  const [requiredOfficials, setRequiredOfficials] = useState(
    game?.required_officials ?? 2
  );
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function checkConflicts() {
    if (!venueId || !startTime) return;
    const res = await fetch("/api/games/check-conflicts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tenantId,
        venueId,
        startTime,
        endTime: endTime || null,
        excludeGameId: game?.id,
      }),
    });
    const data = await res.json();
    if (data.conflicts?.length > 0) {
      setConflictWarning(
        `Venue conflict: ${data.conflicts.length} other game(s) overlap at this venue.`
      );
    } else {
      setConflictWarning(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(game ? `/api/games/${game.id}` : "/api/games", {
        method: game ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenant_id: tenantId,
          sport,
          level: level || null,
          home_team_id: homeTeamId || null,
          away_team_id: awayTeamId || null,
          venue_id: venueId || null,
          start_time: startTime,
          end_time: endTime || null,
          required_officials: requiredOfficials,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save");
      }
      router.push("/dashboard/games");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Sport</label>
        <select
          value={sport}
          onChange={(e) => setSport(e.target.value)}
          className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
        >
          <option>Basketball</option>
          <option>Football</option>
          <option>Soccer</option>
          <option>Volleyball</option>
          <option>Baseball</option>
          <option>Other</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Level</label>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
        >
          <option value="">Select</option>
          <option>Varsity</option>
          <option>JV</option>
          <option>Club</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Home Team</label>
          <select
            value={homeTeamId}
            onChange={(e) => setHomeTeamId(e.target.value)}
            className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
          >
            <option value="">Select</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Away Team</label>
          <select
            value={awayTeamId}
            onChange={(e) => setAwayTeamId(e.target.value)}
            className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
          >
            <option value="">Select</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Venue</label>
        <select
          value={venueId}
          onChange={(e) => setVenueId(e.target.value)}
          onBlur={checkConflicts}
          className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
        >
          <option value="">Select</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Start Time</label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            onBlur={checkConflicts}
            required
            className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">End Time (optional)</label>
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            onBlur={checkConflicts}
            className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Required Officials</label>
        <input
          type="number"
          min={1}
          max={10}
          value={requiredOfficials}
          onChange={(e) => setRequiredOfficials(parseInt(e.target.value) || 2)}
          className="w-full rounded-lg border border-slate-600 px-4 py-2 bg-slate-800"
        />
      </div>
      {conflictWarning && (
        <div className="rounded-lg bg-mint-100 px-3 py-2 text-mint-900 dark:bg-mint-900/30 dark:text-mint-200">
          ⚠️ {conflictWarning}
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-100 px-3 py-2 text-red-800 dark:bg-red-900/50 dark:text-red-300">
          {error}
        </div>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-slate-600 px-4 py-2 dark:border-slate-600"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-mint-500 px-4 py-2 font-medium text-slate-900 disabled:opacity-50"
        >
          {loading ? "Saving..." : game ? "Update" : "Create"}
        </button>
      </div>
    </form>
  );
}
