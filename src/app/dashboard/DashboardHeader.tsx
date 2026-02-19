"use client";

import Link from "next/link";
import type { Profile } from "@/types/database";

interface Membership {
  id: string;
  tenant_id: string;
  tenants: { id: string; name: string; slug: string; type: string };
}

interface DashboardHeaderProps {
  profile: Profile;
  memberships: Membership[];
  defaultTenantId: string | null;
}

export default function DashboardHeader({
  profile,
  memberships,
  defaultTenantId,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        {memberships.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Org</span>
            <div className="flex gap-1">
              {memberships.map((m) => (
                <Link
                  key={m.id}
                  href={`/dashboard?tenant=${m.tenant_id}`}
                  className={`rounded-md px-2.5 py-1 text-sm font-medium transition ${
                    defaultTenantId === m.tenant_id
                      ? "bg-mint-500/20 text-mint-400 ring-1 ring-mint-500/30"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  {m.tenants?.name ?? "Tenant"}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/notifications"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Notifications"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </Link>
        <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
          <div className="text-right">
            <p className="text-sm font-medium text-white">
              {profile.full_name || "User"}
            </p>
            <p className="text-xs text-slate-500">{profile.email}</p>
          </div>
          <form action="/auth/sign-out" method="POST">
            <button
              type="submit"
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
