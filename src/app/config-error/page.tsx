"use client";

import { useEffect, useState } from "react";

export default function ConfigErrorPage() {
  const [missing, setMissing] = useState<string[]>([]);

  useEffect(() => {
    const required = [
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    ];
    const m: string[] = [];
    for (const key of required) {
      const val = (process.env as Record<string, string>)[key];
      if (!val || val.trim() === "") {
        m.push(key);
      }
    }
    setMissing(m);
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6">
      <div className="w-full max-w-md rounded-2xl border-2 border-red-800 bg-slate-900 p-8 shadow-lg">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-900/50 text-2xl">
            ⚠️
          </div>
          <h1 className="text-2xl font-bold text-red-300">
            Configuration Error
          </h1>
        </div>
        <p className="mb-4 text-slate-400">
          The application cannot start because required environment variables are
          missing. Add these to your <code className="rounded bg-slate-700 px-1">.env.local</code> file:
        </p>
        <ul className="mb-6 space-y-2">
          {missing.map((key) => (
            <li
              key={key}
              className="rounded-lg bg-red-900/30 px-3 py-2 font-mono text-sm text-red-200"
            >
              {key}
            </li>
          ))}
        </ul>
        <p className="text-sm text-slate-500">
          Copy <code className="rounded bg-slate-700 px-1">.env.local.example</code> to{" "}
          <code className="rounded bg-slate-700 px-1">.env.local</code> and fill in your
          Supabase and Stripe keys.
        </p>
      </div>
    </div>
  );
}
