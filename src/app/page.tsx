import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import InteractiveScoreboard from "./InteractiveScoreboard";
import LandingGraphics from "./LandingGraphics";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="relative min-h-screen bg-[#030712]">
      <LandingGraphics />
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-[#030712]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-xl font-bold text-mint-400">
            The Official App
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/#features" className="text-sm font-medium text-slate-300 hover:text-mint-400 transition">
              Features
            </Link>
            <Link href="/pricing" className="text-sm font-medium text-slate-300 hover:text-mint-400 transition">
              Pricing
            </Link>
            <Link href="/auth/sign-in" className="text-sm font-medium text-slate-300 hover:text-mint-400 transition">
              Sign In
            </Link>
            <Link
              href="/auth/sign-up"
              className="rounded-lg bg-mint-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-mint-400"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-6xl">
            Sports operations,{" "}
            <span className="text-mint-400">simplified</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Referee staffing, venue scheduling, and payroll—all in one mobile-first platform.
            Built for leagues, schools, and officials.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/auth/sign-up"
              className="rounded-xl bg-mint-500 px-8 py-4 text-lg font-semibold text-slate-950 transition hover:bg-mint-400"
            >
              Start free trial
            </Link>
            <Link
              href="/auth/sign-in"
              className="rounded-xl border border-white/10 px-8 py-4 text-lg font-medium text-slate-200 transition hover:border-mint-500/50 hover:text-mint-400"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Demo */}
      <InteractiveScoreboard />

      {/* Features */}
      <section id="features" className="border-t border-white/[0.06] px-4 py-24 scroll-mt-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white">
            Everything you need to run the show
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-slate-400">
            From scheduling to payroll, The Official App handles the complexity.
          </p>

          {/* Featured cards */}
          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Official Staffing",
                desc: "Set availability, get assigned, accept or decline. Auto-assign saves hours.",
                icon: "✓",
              },
              {
                title: "Venue Scheduling",
                desc: "Create games, manage venues, detect conflicts before they happen.",
                icon: "📅",
              },
              {
                title: "Replacement Requests",
                desc: "Officials cancel? Open a slot. Eligible officials get notified instantly.",
                icon: "🔄",
              },
              {
                title: "Payroll Export",
                desc: "Export completed assignments to CSV for payment processing.",
                icon: "📊",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition hover:border-mint-500/30 hover:bg-white/[0.04]"
              >
                <div className="mb-4 text-2xl">{f.icon}</div>
                <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Full feature list */}
          <div className="mt-24">
            <h3 className="text-center text-xl font-semibold text-white">
              Full feature list
            </h3>
            <div className="mx-auto mt-10 grid max-w-4xl gap-x-16 gap-y-6 text-slate-400 sm:grid-cols-2 md:grid-cols-3">
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Role-based onboarding (league, school, coach, official, scorekeeper, fan)</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Multi-tenant leagues & schools</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Venues, teams & game management</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Venue conflict detection</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Official availability (weekly + date overrides)</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Manual & auto-assign officials to games</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Replacement requests when officials cancel</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>In-app notifications & realtime updates</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Payroll CSV export for completed assignments</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Public schedules (shareable links)</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Stripe billing (Starter & Pro plans)</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>CRM-style dashboard by role</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Super admin panel</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-mint-500">•</span>
                <span>Mobile-first design</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-white/[0.06] px-4 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-white">
            Ready to streamline your season?
          </h2>
          <p className="mt-4 text-slate-400">
            Join leagues and schools already using The Official App.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/auth/sign-up"
              className="rounded-xl bg-mint-500 px-8 py-4 text-lg font-semibold text-slate-950 transition hover:bg-mint-400"
            >
              Get started free
            </Link>
            <Link
              href="/pricing"
              className="rounded-xl border border-white/10 px-8 py-4 text-lg font-medium text-slate-200 transition hover:border-mint-500/50 hover:text-mint-400"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <Link href="/" className="text-lg font-bold text-mint-400">
              The Official App
            </Link>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Link href="/#features" className="text-sm text-slate-500 hover:text-mint-400 transition">
                Features
              </Link>
              <Link href="/pricing" className="text-sm text-slate-500 hover:text-mint-400 transition">
                Pricing
              </Link>
              <Link href="/auth/sign-in" className="text-sm text-slate-500 hover:text-mint-400 transition">
                Sign In
              </Link>
              <Link href="/auth/sign-up" className="text-sm text-slate-500 hover:text-mint-400 transition">
                Sign Up
              </Link>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-slate-600 sm:text-left">
            © {new Date().getFullYear()} The Official App. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
