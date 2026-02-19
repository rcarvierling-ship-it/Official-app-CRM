"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/types/database";

const MOBILE_ITEMS: { href: string; label: string; icon: string; roles?: string[] }[] = [
  { href: "/dashboard", label: "Home", icon: "◉" },
  { href: "/dashboard/schedule", label: "Schedule", icon: "📅", roles: ["league_admin", "school_admin", "coach", "official", "scorekeeper"] },
  { href: "/dashboard/browse", label: "Browse", icon: "🔍", roles: ["fan"] },
  { href: "/dashboard/games", label: "Games", icon: "🏀", roles: ["league_admin", "school_admin", "coach", "scorekeeper"] },
  { href: "/dashboard/staffing", label: "Staff", icon: "📋", roles: ["league_admin", "school_admin"] },
  { href: "/dashboard/availability", label: "Avail", icon: "📆", roles: ["official"] },
  { href: "/dashboard/assignments", label: "Assign", icon: "✓", roles: ["official"] },
  { href: "/dashboard/notifications", label: "Alerts", icon: "🔔" },
];

export default function MobileNav({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const visible = MOBILE_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(profile.role)
  ).slice(0, 5);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-slate-800 bg-slate-950/95 backdrop-blur-md lg:hidden">
      <div className="flex w-full justify-around px-2 py-2">
        {visible.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-2 text-[10px] font-medium transition ${
                isActive ? "text-mint-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
