"use client";

import Link from "next/link";
import RevealOnScroll from "./components/RevealOnScroll";
import InteractiveScoreboard from "./InteractiveScoreboard";

const FEATURES = [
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
];

const FEATURE_LIST = [
  "Role-based onboarding (league, school, coach, official, scorekeeper, fan)",
  "Multi-tenant leagues & schools",
  "Venues, teams & game management",
  "Venue conflict detection",
  "Official availability (weekly + date overrides)",
  "Manual & auto-assign officials to games",
  "Replacement requests when officials cancel",
  "In-app notifications & realtime updates",
  "Payroll CSV export for completed assignments",
  "Public schedules (shareable links)",
  "Stripe billing (Starter & Pro plans)",
  "CRM-style dashboard by role",
  "Super admin panel",
  "Mobile-first design",
];

export default function MarketingContent() {
  return (
    <>
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-[#030712]/90 backdrop-blur-xl transition-all duration-300">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link
            href="/"
            className="text-xl font-bold text-mint-400 transition hover:text-mint-300"
          >
            The Official App
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/#features"
              className="text-sm font-medium text-slate-300 transition hover:text-mint-400"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="text-sm font-medium text-slate-300 transition hover:text-mint-400"
            >
              Pricing
            </Link>
            <Link
              href="/auth/sign-in"
              className="text-sm font-medium text-slate-300 transition hover:text-mint-400"
            >
              Sign In
            </Link>
            <Link
              href="/auth/sign-up"
              className="rounded-lg bg-mint-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-mint-400 hover:shadow-lg hover:shadow-mint-500/20"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="animate-fade-in-up text-4xl font-bold tracking-tight text-white md:text-6xl">
            Sports operations,{" "}
            <span className="bg-gradient-to-r from-mint-400 to-mint-600 bg-clip-text text-transparent">
              simplified
            </span>
          </h1>
          <p className="animate-fade-in-up mx-auto mt-6 max-w-2xl text-lg text-slate-400 animate-delay-100">
            Referee staffing, venue scheduling, and payroll—all in one
            mobile-first platform. Built for leagues, schools, and officials.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-in-up animate-delay-200">
            <Link
              href="/auth/sign-up"
              className="w-full rounded-xl bg-mint-500 px-8 py-4 text-center text-lg font-semibold text-slate-950 transition hover:bg-mint-400 hover:shadow-lg hover:shadow-mint-500/25 sm:w-auto"
            >
              Start free trial
            </Link>
            <Link
              href="/auth/sign-in"
              className="w-full rounded-xl border border-white/10 px-8 py-4 text-center text-lg font-medium text-slate-200 transition hover:border-mint-500/50 hover:text-mint-400 sm:w-auto"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Demo */}
      <RevealOnScroll>
        <InteractiveScoreboard />
      </RevealOnScroll>

      {/* Features */}
      <section
        id="features"
        className="border-t border-white/[0.06] px-4 py-24 scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl">
          <RevealOnScroll>
            <h2 className="text-center text-3xl font-bold text-white md:text-4xl">
              Everything you need to run the show
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-slate-400">
              From scheduling to payroll, The Official App handles the
              complexity.
            </p>
          </RevealOnScroll>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <RevealOnScroll key={f.title} delay={i * 80}>
                <div className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-all duration-300 hover:border-mint-500/30 hover:bg-white/[0.04] hover:shadow-xl hover:shadow-mint-500/5">
                  <div className="mb-4 text-2xl transition-transform duration-300 group-hover:scale-110">
                    {f.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-slate-400">{f.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          <RevealOnScroll delay={200}>
            <div className="mt-24">
              <h3 className="text-center text-xl font-semibold text-white">
                Full feature list
              </h3>
              <div className="mx-auto mt-10 grid max-w-4xl gap-x-16 gap-y-6 text-slate-400 sm:grid-cols-2 md:grid-cols-3">
                {FEATURE_LIST.map((item, i) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 transition-colors hover:text-slate-300"
                  >
                    <span className="text-mint-500 shrink-0">•</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* CTA */}
      <RevealOnScroll>
        <section className="border-t border-white/[0.06] px-4 py-24">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-white md:text-4xl">
              Ready to streamline your season?
            </h2>
            <p className="mt-4 text-slate-400">
              Join leagues and schools already using The Official App.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/auth/sign-up"
                className="rounded-xl bg-mint-500 px-8 py-4 text-lg font-semibold text-slate-950 transition hover:bg-mint-400 hover:shadow-lg hover:shadow-mint-500/25"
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
      </RevealOnScroll>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <Link
              href="/"
              className="text-lg font-bold text-mint-400 transition hover:text-mint-300"
            >
              The Official App
            </Link>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Link
                href="/#features"
                className="text-sm text-slate-500 transition hover:text-mint-400"
              >
                Features
              </Link>
              <Link
                href="/pricing"
                className="text-sm text-slate-500 transition hover:text-mint-400"
              >
                Pricing
              </Link>
              <Link
                href="/auth/sign-in"
                className="text-sm text-slate-500 transition hover:text-mint-400"
              >
                Sign In
              </Link>
              <Link
                href="/auth/sign-up"
                className="text-sm text-slate-500 transition hover:text-mint-400"
              >
                Sign Up
              </Link>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-slate-600 sm:text-left">
            © {new Date().getFullYear()} The Official App. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
