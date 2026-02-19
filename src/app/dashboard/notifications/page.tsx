"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { format } from "date-fns";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("notifications")
        .select("id, type, title, body, read, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      setNotifications(data ?? []);
      setLoading(false);
    }
    load();

    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  async function markRead(id: string) {
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="mt-4 space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Notifications</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        Your alerts and updates
      </p>

      <div className="mt-6 space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => !n.read && markRead(n.id)}
            className={`cursor-pointer rounded-xl border p-4 ${
              n.read
                ? "border-slate-200 bg-slate-50 "
                : "border-mint-800 bg-mint-900/20"
            }`}
          >
            <div className="flex justify-between">
              <span className="font-medium">{n.title}</span>
              <span className="text-sm text-slate-500">
                {format(new Date(n.created_at), "MMM d, h:mm a")}
              </span>
            </div>
            {n.body && (
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {n.body}
              </div>
            )}
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <p className="mt-8 text-slate-600 dark:text-slate-400">
          No notifications.
        </p>
      )}
    </div>
  );
}
