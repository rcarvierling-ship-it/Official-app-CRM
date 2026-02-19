import Link from "next/link";

const PLANS = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    desc: "Essential features for small leagues and schools",
    features: [
      "Unlimited games & venues",
      "Up to 25 officials",
      "Official availability & assignments",
      "Replacement requests",
      "Payroll CSV export",
      "Public schedule",
    ],
    cta: "Get started",
    href: "/auth/sign-up",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$79",
    period: "/month",
    desc: "Full features for growing organizations",
    features: [
      "Everything in Starter",
      "Unlimited officials",
      "Auto-assign officials",
      "Venue conflict detection",
      "Stripe billing portal",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/auth/sign-up",
    highlighted: true,
  },
];

export default function PricingPage() {
  return (
    <div className="relative min-h-screen bg-[#030712]">
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-[#030712]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-xl font-bold text-mint-400">
            The Official App
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/#features" className="text-sm font-medium text-slate-300 hover:text-mint-400 transition">
              Features
            </Link>
            <Link href="/pricing" className="text-sm font-medium text-mint-400">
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

      <main className="px-4 pt-32 pb-24">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">
            Built for leagues, schools, and athletic departments. No hidden fees.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-8 md:grid-cols-2">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-8 ${
                plan.highlighted
                  ? "border-mint-500/50 bg-mint-950/20"
                  : "border-white/[0.06] bg-white/[0.02]"
              }`}
            >
              <h2 className="text-xl font-bold text-white">{plan.name}</h2>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">{plan.price}</span>
                <span className="text-slate-500">{plan.period}</span>
              </div>
              <p className="mt-2 text-slate-400">{plan.desc}</p>
              <ul className="mt-6 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="text-mint-500">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`mt-8 block w-full rounded-xl py-3 text-center font-semibold transition ${
                  plan.highlighted
                    ? "bg-mint-500 text-slate-950 hover:bg-mint-400"
                    : "border border-white/10 text-white hover:border-mint-500/50 hover:text-mint-400"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-12 max-w-xl text-center text-sm text-slate-500">
          Officials, coaches, scorekeepers, and fans use the app for free. Only league and school administrators need a subscription.
        </p>

        <div className="mt-16 text-center">
          <Link
            href="/"
            className="text-mint-400 hover:text-mint-300 transition"
          >
            ← Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
