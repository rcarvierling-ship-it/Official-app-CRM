"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/types/database";

interface NavGroup {
  label: string;
  items: { href: string; label: string; roles?: string[] }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Operations",
    items: [
      { href: "/dashboard", label: "Overview" },
      { href: "/dashboard/browse", label: "Browse", roles: ["fan"] },
      { href: "/dashboard/schedule", label: "Schedule", roles: ["league_admin", "school_admin", "coach", "official", "scorekeeper", "fan"] },
      { href: "/dashboard/games", label: "Games", roles: ["league_admin", "school_admin", "coach", "scorekeeper"] },
      { href: "/dashboard/staffing", label: "Staffing", roles: ["league_admin", "school_admin"] },
    ],
  },
  {
    label: "My Work",
    items: [
      { href: "/dashboard/availability", label: "Availability", roles: ["official"] },
      { href: "/dashboard/assignments", label: "Assignments", roles: ["official"] },
      { href: "/dashboard/replacements", label: "Replacements", roles: ["official"] },
    ],
  },
  {
    label: "People & Places",
    items: [
      { href: "/dashboard/officials", label: "Officials", roles: ["league_admin", "school_admin"] },
      { href: "/dashboard/teams", label: "Teams", roles: ["league_admin", "school_admin"] },
      { href: "/dashboard/venues", label: "Venues", roles: ["league_admin", "school_admin"] },
    ],
  },
  {
    label: "Finance & Settings",
    items: [
      { href: "/dashboard/payroll", label: "Payroll", roles: ["league_admin", "school_admin"] },
      { href: "/dashboard/billing", label: "Billing", roles: ["league_admin", "school_admin"] },
      { href: "/dashboard/notifications", label: "Notifications" },
    ],
  },
];

interface DashboardSidebarProps {
  profile: Profile;
}

export default function DashboardSidebar({ profile }: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-slate-950/50 lg:block">
      <div className="sticky top-0 flex h-screen flex-col py-6">
        <Link href="/dashboard" className="mb-8 px-6">
          <span className="text-lg font-bold tracking-tight text-white">
            The Official App
          </span>
        </Link>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.roles || item.roles.includes(profile.role)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.href + item.label}>
                        <Link
                          href={item.href}
                          className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                            isActive
                              ? "bg-mint-500/15 text-mint-400"
                              : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
