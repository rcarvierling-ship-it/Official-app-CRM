"use client";

import { useEffect, useState } from "react";

export default function BillingPage() {
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState<{
    status: string;
    plan: string | null;
    current_period_end: string | null;
  } | null>(null);

  useEffect(() => {
    fetch("/api/billing/subscription")
      .then((r) => r.json())
      .then((d) => setSubscription(d.subscription ?? null));
  }, []);

  async function checkout(plan: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  async function openPortal() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Billing</h1>
      <p className="mt-1 text-slate-400">
        Manage your subscription
      </p>

      <div className="mt-8 space-y-6">
        {subscription && (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
            <h2 className="font-semibold">Current plan</h2>
            <p className="mt-2">
              Status:{" "}
              <span
                className={
                  subscription.status === "active"
                    ? "text-green-400"
                    : "text-mint-400"
                }
              >
                {subscription.status}
              </span>
            </p>
            {subscription.plan && <p>Plan: {subscription.plan}</p>}
            {subscription.current_period_end && (
              <p className="text-sm text-slate-500">
                Current period ends:{" "}
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </p>
            )}
            {subscription.status === "active" && (
              <button
                onClick={openPortal}
                disabled={loading}
                className="mt-4 rounded-lg bg-mint-500 px-4 py-2 font-medium text-slate-900 disabled:opacity-50"
              >
                Manage subscription
              </button>
            )}
          </div>
        )}

        {(!subscription || subscription.status !== "active") && (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
            <h2 className="font-semibold">Plans</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-700 p-4 dark:border-slate-600">
                <h3 className="font-medium">Starter</h3>
                <p className="mt-1 text-2xl font-bold">$29/mo</p>
                <p className="mt-2 text-sm text-slate-400">
                  Essential features for small leagues
                </p>
                <button
                  onClick={() => checkout("starter")}
                  disabled={loading}
                  className="mt-4 w-full rounded-lg bg-mint-500 py-2 font-medium text-slate-900 disabled:opacity-50"
                >
                  Subscribe
                </button>
              </div>
              <div className="rounded-lg border border-mint-500 p-4">
                <h3 className="font-medium">Pro</h3>
                <p className="mt-1 text-2xl font-bold">$79/mo</p>
                <p className="mt-2 text-sm text-slate-400">
                  Full features for growing organizations
                </p>
                <button
                  onClick={() => checkout("pro")}
                  disabled={loading}
                  className="mt-4 w-full rounded-lg bg-mint-500 py-2 font-medium text-slate-900 disabled:opacity-50"
                >
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
