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
          <span className="text-xl font-bold text-mint-400">The Official App</span>
          <div className="flex gap-4">
            <Link
              href="/auth/sign-in"
              className="text-sm font-medium text-slate-300 hover:text-mint-400 transition"
            >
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
      <section className="border-t border-white/[0.06] px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white">
            Everything you need to run the show
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-slate-400">
            From scheduling to payroll, The Official App handles the complexity.
          </p>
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
          <Link
            href="/auth/sign-up"
            className="mt-8 inline-block rounded-xl bg-mint-500 px-8 py-4 text-lg font-semibold text-slate-950 transition hover:bg-mint-400"
          >
            Get started free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] px-4 py-8">
        <div className="mx-auto max-w-6xl flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-sm text-slate-500">© The Official App</span>
          <div className="flex gap-6">
            <Link href="/auth/sign-in" className="text-sm text-slate-500 hover:text-mint-400">
              Sign In
            </Link>
            <Link href="/auth/sign-up" className="text-sm text-slate-500 hover:text-mint-400">
              Sign Up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
