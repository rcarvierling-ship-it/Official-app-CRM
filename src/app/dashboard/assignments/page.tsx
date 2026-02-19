"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { format } from "date-fns";

interface Assignment {
  id: string;
  game_id: string;
  status: string;
  pay_rate_cents: number;
  games: {
    sport: string;
    level: string | null;
    start_time: string;
    venues: { name: string } | null;
    home_team: { name: string } | null;
    away_team: { name: string } | null;
  } | null;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    let userId: string | null = null;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      userId = user.id;

      const { data: assigns } = await supabase
        .from("assignments")
        .select("id, game_id, status, pay_rate_cents")
        .eq("official_user_id", user.id)
        .order("created_at", { ascending: false });

      if (!assigns?.length) {
        setAssignments([]);
        setLoading(false);
        return;
      }

      const gameIds = assigns.map((a) => a.game_id);
      const { data: games } = await supabase
        .from("games")
        .select(`
          id, sport, level, start_time,
          venues(name),
          home_team:teams!games_home_team_id_fkey(name),
          away_team:teams!games_away_team_id_fkey(name)
        `)
        .in("id", gameIds);

      const gameMap = new Map((games ?? []).map((g) => [g.id, g]));
      setAssignments(
        assigns.map((a) => ({
          ...a,
          games: gameMap.get(a.game_id) as unknown as Assignment["games"],
        }))
      );
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel("assignments")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "assignments",
        },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  async function respond(assignmentId: string, status: "accepted" | "declined" | "canceled") {
    if (status === "canceled" && !window.confirm("Cancel this assignment? This may open a replacement request.")) {
      return;
    }
    await supabase
      .from("assignments")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", assignmentId);
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">My Assignments</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Accept or decline game assignments
      </p>

      <div className="mt-6 space-y-4">
        {assignments.map((a) => {
          const g = a.games;
          if (!g) return null;
          const ht = (g as unknown as { home_team: { name: string } | null }).home_team;
          const at = (g as unknown as { away_team: { name: string } | null }).away_team;
          const v = (g as unknown as { venues: { name: string } | null }).venues;

          return (
            <div
              key={a.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="flex justify-between">
                <span className="font-medium">
                  {g.sport} {g.level && `(${g.level})`}
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-xs ${
                    a.status === "accepted"
                      ? "bg-green-100 dark:bg-green-900/50"
                      : a.status === "declined" || a.status === "canceled"
                        ? "bg-red-100 dark:bg-red-900/50"
                        : "bg-amber-100 dark:bg-amber-900/50"
                  }`}
                >
                  {a.status}
                </span>
              </div>
              <div className="mt-2">
                {at?.name ?? "TBD"} @ {ht?.name ?? "TBD"}
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {v?.name ?? "TBD"} • {format(new Date(g.start_time), "MMM d, h:mm a")}
              </div>
              {a.status === "assigned" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => respond(a.id, "accepted")}
                    className="rounded-lg bg-green-500 px-3 py-1.5 text-sm font-medium text-white"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => respond(a.id, "declined")}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
                  >
                    Decline
                  </button>
                </div>
              )}
              {(a.status === "accepted" || a.status === "assigned") && (
                <button
                  onClick={() => respond(a.id, "canceled")}
                  className="mt-2 text-sm text-red-600 hover:underline dark:text-red-400"
                >
                  Cancel assignment
                </button>
              )}
              {a.pay_rate_cents > 0 && (
                <div className="mt-2 text-sm">${(a.pay_rate_cents / 100).toFixed(2)}</div>
              )}
            </div>
          );
        })}
      </div>

      {assignments.length === 0 && (
        <p className="mt-8 text-slate-600 dark:text-slate-400">
          No assignments yet.
        </p>
      )}
    </div>
  );
}
