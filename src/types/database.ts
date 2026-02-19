export type Role =
  | "super_admin"
  | "league_admin"
  | "school_admin"
  | "coach"
  | "official"
  | "scorekeeper"
  | "fan";

export type TenantType = "league" | "school";

export type GameStatus = "scheduled" | "in_progress" | "final" | "canceled";
export type AssignmentStatus =
  | "assigned"
  | "accepted"
  | "declined"
  | "canceled"
  | "completed";
export type ReplacementRequestStatus = "open" | "filled" | "closed";
export type MembershipStatus = "active" | "pending";

export interface Tenant {
  id: string;
  type: TenantType;
  name: string;
  slug: string;
  timezone: string;
  primary_sport: string | null;
  mascot: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: Role;
  onboarding_complete: boolean;
  default_tenant_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TenantMembership {
  id: string;
  tenant_id: string;
  user_id: string;
  role: Role;
  status: MembershipStatus;
  created_at: string;
}

export interface Venue {
  id: string;
  tenant_id: string;
  name: string;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  tenant_id: string;
  name: string;
  level: string | null;
  created_at: string;
  updated_at: string;
}

export interface Game {
  id: string;
  tenant_id: string;
  sport: string;
  level: string | null;
  home_team_id: string | null;
  away_team_id: string | null;
  venue_id: string | null;
  start_time: string;
  end_time: string | null;
  required_officials: number;
  required_cert_level: string | null;
  status: GameStatus;
  created_at: string;
  updated_at: string;
}

export interface OfficialProfile {
  id: string;
  tenant_id: string;
  user_id: string;
  cert_level: string | null;
  sports: string[];
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface OfficialAvailability {
  id: string;
  tenant_id: string;
  user_id: string;
  type: "weekly" | "override";
  day_of_week: number | null;
  start_time: string | null;
  end_time: string | null;
  date: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  tenant_id: string;
  game_id: string;
  official_user_id: string;
  status: AssignmentStatus;
  pay_rate_cents: number;
  created_at: string;
  updated_at: string;
}

export interface ReplacementRequest {
  id: string;
  tenant_id: string;
  game_id: string;
  status: ReplacementRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  tenant_id: string | null;
  type: string;
  title: string;
  body: string | null;
  read: boolean;
  created_at: string;
}
