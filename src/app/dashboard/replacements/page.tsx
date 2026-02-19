"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";

interface Replacement {
  id: string;
  game_id: string;
  status: string;
  games: {
    sport: string;
    level: string | null;
    start_time: string;
    venues: { name: string } | null;
    home_team: { name: string } | null;
    away_team: { name: string } | null;
  } | null;
}

export default function ReplacementsPage() {
  const [replacements, setReplacements] = useState<Replacement[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: memberships } = await supabase
        .from("tenant_memberships")
        .select("tenant_id")
        .eq("user_id", user.id)
        .eq("status", "active");

      if (!memberships?.length) {
        setLoading(false);
        return;
      }

      const tenantIds = memberships.map((m) => m.tenant_id);
      const { data: reqs } = await supabase
        .from("replacement_requests")
        .select("id, game_id, status")
        .in("tenant_id", tenantIds)
        .eq("status", "open");

      if (!reqs?.length) {
        setReplacements([]);
        setLoading(false);
        return;
      }

      const gameIds = reqs.map((r) => r.game_id);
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
      const reqWithGame = reqs.map((r) => ({
        ...r,
        games: gameMap.get(r.game_id) as unknown as Replacement["games"],
      }));

      setReplacements(reqWithGame);
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel("replacements")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "replacement_requests",
        },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  async function acceptReplacement(r: Replacement) {
    if (!r.games) return;
    setAccepting(r.id);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: membership } = await supabase
        .from("tenant_memberships")
        .select("tenant_id")
        .eq("user_id", user.id)
        .eq("status", "active")
        .limit(1)
        .single();

      if (!membership) return;

      const res = await fetch("/api/staffing/accept-replacement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          replacementRequestId: r.id,
          gameId: r.game_id,
          tenantId: membership.tenant_id,
        }),
      });
      if (res.ok) {
        setReplacements((prev) => prev.filter((x) => x.id !== r.id));
      }
    } finally {
      setAccepting(null);
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Replacement Requests</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Open spots you can accept
      </p>

      <div className="mt-6 space-y-4">
        {replacements.map((r) => {
          const g = r.games;
          if (!g) return null;
          const ht = (g as unknown as { home_team: { name: string } | null }).home_team;
          const at = (g as unknown as { away_team: { name: string } | null }).away_team;
          const v = (g as unknown as { venues: { name: string } | null }).venues;

          return (
            <div
              key={r.id}
              className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-800 dark:bg-amber-900/20"
            >
              <div className="font-medium">
                {g.sport} {g.level && `(${g.level})`}
              </div>
              <div className="mt-2">
                {at?.name ?? "TBD"} @ {ht?.name ?? "TBD"}
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {v?.name ?? "TBD"} • {format(new Date(g.start_time), "MMM d, h:mm a")}
              </div>
              <button
                onClick={() => acceptReplacement(r)}
                disabled={accepting !== null}
                className="mt-4 rounded-lg bg-amber-500 px-4 py-2 font-medium text-slate-900 disabled:opacity-50"
              >
                {accepting === r.id ? "Accepting..." : "Accept"}
              </button>
            </div>
          );
        })}
      </div>

      {replacements.length === 0 && (
        <p className="mt-8 text-slate-600 dark:text-slate-400">
          No open replacement requests.
        </p>
      )}
    </div>
  );
}
