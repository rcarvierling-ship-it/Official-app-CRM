/**
 * Environment variable validation.
 * If any required var is missing, the app shows a configuration error page.
 */

const REQUIRED_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
} as const;

const SERVER_ONLY_ENV = {
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
} as const;

export function getEnvConfig(): {
  valid: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  for (const [key, value] of Object.entries(REQUIRED_ENV)) {
    if (!value || value.trim() === "") {
      missing.push(key);
    }
  }
  return {
    valid: missing.length === 0,
    missing,
  };
}

export function getServerEnvConfig(): {
  valid: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  for (const [key, value] of Object.entries(SERVER_ONLY_ENV)) {
    if (!value || value.trim() === "") {
      missing.push(key);
    }
  }
  return {
    valid: missing.length === 0,
    missing,
  };
}

export function isEnvConfigured(): boolean {
  return getEnvConfig().valid;
}
