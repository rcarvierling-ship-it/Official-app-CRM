"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const ADMIN_ROUTES = [
  "/dashboard/games",
  "/dashboard/staffing",
  "/dashboard/officials",
  "/dashboard/venues",
  "/dashboard/teams",
  "/dashboard/payroll",
  "/dashboard/billing",
];

function isAdminRoute(path: string): boolean {
  return ADMIN_ROUTES.some((r) => path === r || path.startsWith(r + "/"));
}

interface AdminPaywallProps {
  isAdmin: boolean;
  subscriptionActive: boolean;
  children: React.ReactNode;
}

export default function AdminPaywall({
  isAdmin,
  subscriptionActive,
  children,
}: AdminPaywallProps) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isAdmin && !subscriptionActive && isAdminRoute(pathname)) {
      if (!pathname.startsWith("/dashboard/billing")) {
        router.replace("/dashboard/billing?paywall=1");
      }
    }
  }, [isAdmin, subscriptionActive, pathname, router]);

  return <>{children}</>;
}
