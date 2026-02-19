import type { Role } from "@/types/database";

/**
 * Maps each role to its primary dashboard route.
 * Used by: /dashboard (home redirect), onboarding completion, middleware.
 */
export const ROLE_DASHBOARD: Record<Role, string> = {
  super_admin: "/admin",
  league_admin: "/dashboard/league",
  school_admin: "/dashboard/school",
  coach: "/dashboard/coach",
  official: "/dashboard/official",
  scorekeeper: "/dashboard/scorekeeper",
  fan: "/dashboard/fan",
};

export function getDashboardForRole(role: Role): string {
  return ROLE_DASHBOARD[role] ?? "/dashboard/fan";
}
