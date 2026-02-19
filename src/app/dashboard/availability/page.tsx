"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AvailabilityPage() {
  const [weekly, setWeekly] = useState<{ day_of_week: number; start_time: string; end_time: string; is_available: boolean }[]>([]);
  const [overrides, setOverrides] = useState<{ date: string; is_available: boolean }[]>([]);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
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

      const tid = memberships?.[0]?.tenant_id ?? null;
      setTenantId(tid);

      if (tid) {
        const { data: avail } = await supabase
          .from("official_availability")
          .select("type, day_of_week, start_time, end_time, date, is_available")
          .eq("tenant_id", tid)
          .eq("user_id", user.id);

        const w = (avail ?? [])
          .filter((a) => a.type === "weekly")
          .map((a) => ({
            day_of_week: a.day_of_week ?? 0,
            start_time: a.start_time ?? "09:00",
            end_time: a.end_time ?? "17:00",
            is_available: a.is_available ?? true,
          }));

        const ov = (avail ?? [])
          .filter((a) => a.type === "override")
          .map((a) => ({
            date: a.date ?? "",
            is_available: a.is_available ?? true,
          }));

        setWeekly(
          w.length
            ? w
            : DAYS.map((_, i) => ({
                day_of_week: i,
                start_time: "09:00",
                end_time: "17:00",
                is_available: false,
              }))
        );
        setOverrides(ov);
      }
      setLoading(false);
    }
    load();
  }, [supabase]);

  async function saveWeekly() {
    if (!tenantId) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from("official_availability")
      .delete()
      .eq("tenant_id", tenantId)
      .eq("user_id", user.id)
      .eq("type", "weekly");

    for (const w of weekly.filter((x) => x.is_available)) {
      await supabase.from("official_availability").insert({
        tenant_id: tenantId,
        user_id: user.id,
        type: "weekly",
        day_of_week: w.day_of_week,
        start_time: w.start_time,
        end_time: w.end_time,
        is_available: true,
      });
    }
  }

  function toggleDay(day: number) {
    setWeekly((prev) => {
      const idx = prev.findIndex((p) => p.day_of_week === day);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], is_available: !next[idx].is_available };
        return next;
      }
      return [...prev, { day_of_week: day, start_time: "09:00", end_time: "17:00", is_available: true }];
    });
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 h-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  if (!tenantId) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold">My Availability</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Join a league/school to set availability.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">My Availability</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Set when you&apos;re available for games
      </p>

      <div className="mt-6">
        <h2 className="font-semibold">Weekly availability</h2>
        <p className="text-sm text-slate-500">
          Check days you&apos;re typically available
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {DAYS.map((name, i) => {
            const w = weekly.find((x) => x.day_of_week === i);
            const on = w?.is_available ?? false;
            return (
              <button
                key={i}
                onClick={() => toggleDay(i)}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  on
                    ? "bg-amber-500 text-slate-900"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
        <button
          onClick={saveWeekly}
          className="mt-4 rounded-lg bg-amber-500 px-4 py-2 font-medium text-slate-900"
        >
          Save
        </button>
      </div>
    </div>
  );
}
