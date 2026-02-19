# The Official App

A mobile-first sports operations platform for referee/official staffing and athletic department scheduling.

## Tech Stack

- **Next.js** (App Router) + TypeScript
- **Tailwind CSS**
- **Supabase** (Postgres, Auth, Storage, Realtime)
- **Stripe** (payments)
- **Vercel**-ready deployment

## Setup

### 1. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_STARTER_PRICE_ID=price_xxx
STRIPE_PRO_PRICE_ID=price_xxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

If any required env var is missing, the app shows `/config-error`.

### 2. Supabase

1. Create a Supabase project
2. Run migrations in `supabase/migrations/` (001 and 002)
3. In Supabase Dashboard → Authentication → URL Configuration:
   - Site URL: `http://localhost:3000` (or your Vercel URL)
   - Redirect URLs: `http://localhost:3000/auth/callback`
4. Enable Email auth

### 3. Stripe

1. Create a Stripe account
2. Create Products/Prices for Starter and Pro plans
3. Add Price IDs to env
4. For webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
5. Use the webhook signing secret for `STRIPE_WEBHOOK_SECRET`

### 4. Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Auth**: Sign up, sign in, onboarding flow
- **Roles**: super_admin, league_admin, school_admin, coach, official, scorekeeper, fan
- **Multi-tenant**: Leagues and schools as tenants
- **Scheduling**: Venues, teams, games, venue conflict detection
- **Officials**: Availability, assignments, auto-assign, replacement requests
- **Payroll**: CSV export of completed assignments
- **Notifications**: In-app notification center
- **Public schedule**: `/public/:tenantSlug/schedule`, `/public/:tenantSlug/games/:gameId`
- **Stripe billing**: Starter/Pro plans, checkout, customer portal
- **Admin panel**: `/admin` for super_admin

## Database Schema Setup

**Important:** Run the schema in your Supabase project before using the app.

### Option 1: Supabase SQL Editor (recommended)

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) → your project
2. Go to **SQL Editor** → **New query**
3. Copy the entire contents of `supabase/full_schema.sql`
4. Paste and click **Run**

This creates all tables, indexes, RLS policies, and the auth trigger.

### Option 2: Supabase CLI

```bash
# Link your project (first time)
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

## Creating a Super Admin

In Supabase SQL editor:

```sql
UPDATE profiles SET role = 'super_admin' WHERE email = 'your@email.com';
```
