"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/types/database";

interface Membership {
  id: string;
  tenant_id: string;
  tenants: { id: string; name: string; slug: string; type: string };
}

interface DashboardNavProps {
  profile: Profile;
  memberships: Membership[];
  defaultTenantId: string | null;
  subscriptionActive: boolean;
}

const NAV_ITEMS: { href: string; label: string; roles?: string[] }[] = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard/schedule", label: "Schedule", roles: ["league_admin", "school_admin", "coach", "official", "scorekeeper"] },
  { href: "/dashboard/browse", label: "Browse", roles: ["fan"] },
  { href: "/dashboard/schedule", label: "Schedule", roles: ["fan"] },
  { href: "/dashboard/games", label: "Games", roles: ["league_admin", "school_admin", "coach", "scorekeeper"] },
  { href: "/dashboard/staffing", label: "Staffing", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/officials", label: "Officials", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/availability", label: "My Availability", roles: ["official"] },
  { href: "/dashboard/assignments", label: "My Assignments", roles: ["official"] },
  { href: "/dashboard/replacements", label: "Replacements", roles: ["official"] },
  { href: "/dashboard/payroll", label: "Payroll", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/venues", label: "Venues", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/teams", label: "Teams", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/billing", label: "Billing", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/notifications", label: "Notifications" },
];

export default function DashboardNav({
  profile,
  memberships,
  defaultTenantId,
  subscriptionActive,
}: DashboardNavProps) {
  const pathname = usePathname();

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(profile.role)
  );

  const isAdmin = ["league_admin", "school_admin"].includes(profile.role);
  const showPaywall = isAdmin && !subscriptionActive;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="font-bold text-white">
            The Official App
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard/notifications"
              className="rounded-full p-2 hover:bg-slate-800"
              aria-label="Notifications"
            >
              <span className="text-xl">🔔</span>
            </Link>
            <span className="text-sm text-slate-400">
              {profile.full_name || profile.email}
            </span>
            <form action="/auth/sign-out" method="POST">
              <button
                type="submit"
                className="text-sm text-mint-400 hover:underline"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
        {memberships.length > 0 && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-2">
            {memberships.map((m) => (
              <Link
                key={m.id}
                href={`/dashboard?tenant=${m.tenant_id}`}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${
                  defaultTenantId === m.tenant_id
                    ? "bg-mint-500 text-slate-900"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {m.tenants?.name ?? "Tenant"}
              </Link>
            ))}
          </div>
        )}
      </header>
      {showPaywall && (
        <div className="bg-mint-900/30 px-4 py-2 text-center text-mint-200">
          Your subscription is inactive.{" "}
          <Link href="/dashboard/billing" className="font-medium underline">
            Subscribe to access admin features.
          </Link>
        </div>
      )}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-slate-800 bg-slate-900 md:static md:border-t-0 md:bg-transparent">
        <div className="flex w-full flex-wrap justify-center gap-1 px-2 py-2 md:flex md:flex-row md:justify-start md:gap-2 md:px-4">
          {visibleItems.slice(0, 5).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                pathname === item.href
                  ? "bg-mint-500 text-slate-900"
                  : "text-slate-400 hover:bg-slate-800"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
