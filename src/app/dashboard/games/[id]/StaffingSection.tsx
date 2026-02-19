"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface StaffingSectionProps {
  gameId: string;
  tenantId: string;
  requiredOfficials: number;
}

interface Assignment {
  id: string;
  official_user_id: string;
  status: string;
  pay_rate_cents: number;
  profiles: { full_name: string; email: string } | null;
}

export default function StaffingSection({
  gameId,
  tenantId,
  requiredOfficials,
}: StaffingSectionProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [eligibles, setEligibles] = useState<{ user_id: string; full_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [replacementOpen, setReplacementOpen] = useState(false);

  const filled = assignments.filter(
    (a) => a.status === "assigned" || a.status === "accepted" || a.status === "completed"
  ).length;
  const status =
    filled >= requiredOfficials
      ? "fully_staffed"
      : filled > 0
        ? "partially_staffed"
        : "unstaffed";

  useEffect(() => {
    const supabase = createClient();

    const fetchData = async () => {
      const { data: assigns } = await supabase
        .from("assignments")
        .select("id, official_user_id, status, pay_rate_cents")
        .eq("game_id", gameId);

      if (assigns && assigns.length > 0) {
        const ids = assigns.map((a) => a.official_user_id);
        const { data: profs } = await supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", ids);
        const profMap = new Map((profs ?? []).map((p) => [p.id, p]));
        setAssignments(
          assigns.map((a) => ({
            ...a,
            profiles: profMap.get(a.official_user_id) ?? null,
          }))
        );
      } else {
        setAssignments([]);
      }

      const res = await fetch(
        `/api/staffing/eligibles?gameId=${gameId}&tenantId=${tenantId}`
      );
      const json = await res.json();
      setEligibles(json.officials ?? []);
      setLoading(false);
    };

    fetchData();

    const channel = supabase
      .channel(`assignments-${gameId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "assignments",
          filter: `game_id=eq.${gameId}`,
        },
        () => fetchData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [gameId, tenantId]);

  async function assignOfficial(userId: string) {
    setAssigning(userId);
    try {
      const res = await fetch("/api/staffing/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, tenantId, officialUserId: userId }),
      });
      if (!res.ok) throw new Error("Failed");
    } catch {
      // show error
    } finally {
      setAssigning(null);
    }
  }

  async function autoAssign() {
    setAssigning("auto");
    try {
      const res = await fetch("/api/staffing/auto-assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, tenantId }),
      });
      if (!res.ok) throw new Error("Failed");
    } catch {
      // show error
    } finally {
      setAssigning(null);
    }
  }

  async function openReplacement() {
    try {
      const res = await fetch("/api/staffing/replacement-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, tenantId }),
      });
      if (res.ok) setReplacementOpen(true);
    } catch {
      // error
    }
  }

  if (loading) {
    return (
      <div className="mt-8 animate-pulse">
        <div className="h-24 rounded-xl bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  return (
    <div className="mt-8 rounded-xl border border-slate-600 bg-white p-6 bg-slate-800">
      <h2 className="text-lg font-semibold">Staffing</h2>
      <div className="mt-4 flex items-center gap-4">
        <span
          className={`rounded px-2 py-1 text-sm ${
            status === "fully_staffed"
              ? "bg-green-100 text-green-800 dark:bg-green-900/50"
              : status === "partially_staffed"
                ? "bg-mint-100 text-mint-800 dark:bg-mint-900/50"
                : "bg-red-100 text-red-800 dark:bg-red-900/50"
          }`}
        >
          {status.replace("_", " ")}
        </span>
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {filled} / {requiredOfficials} filled
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {assignments.map((a) => (
          <div
            key={a.id}
            className="flex items-center justify-between rounded-lg border border-slate-600 p-3 dark:border-slate-600"
          >
            <div>
              <span className="font-medium">
                {a.profiles?.full_name ?? a.profiles?.email ?? "Unknown"}
              </span>
              <span className="ml-2 text-sm text-slate-500">{a.status}</span>
            </div>
            <span className="text-sm">${(a.pay_rate_cents / 100).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={autoAssign}
          disabled={assigning !== null || filled >= requiredOfficials}
          className="rounded-lg bg-mint-500 px-3 py-1.5 text-sm font-medium text-slate-900 disabled:opacity-50"
        >
          {assigning === "auto" ? "Assigning..." : "Auto-assign"}
        </button>
        {eligibles.map((e) => (
          <button
            key={e.user_id}
            onClick={() => assignOfficial(e.user_id)}
            disabled={assigning !== null || filled >= requiredOfficials}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
          >
            {assigning === e.user_id ? "..." : `Assign ${e.full_name}`}
          </button>
        ))}
      </div>
      {!replacementOpen && (
        <button
          onClick={openReplacement}
          className="mt-4 text-sm text-mint-600 hover:underline dark:text-mint-400"
        >
          Open replacement request
        </button>
      )}
    </div>
  );
}
