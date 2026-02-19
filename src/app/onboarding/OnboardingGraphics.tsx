"use client";

export default function OnboardingGraphics() {
  return (
    <>
      {/* Soft gradient orbs */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(94,234,212,0.06),transparent_50%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_40%_at_20%_100%,rgba(45,212,191,0.04),transparent_50%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_40%_30%_at_80%_20%,rgba(94,234,212,0.03),transparent_50%)]" />

      {/* Subtle grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(rgba(94,234,212,0.4)_1px,transparent_1px),linear-gradient(90deg,rgba(94,234,212,0.4)_1px,transparent_1px)`,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Blur orbs */}
      <div className="pointer-events-none fixed -top-24 -right-24 h-64 w-64 rounded-full bg-mint-500/4 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -left-20 h-48 w-48 rounded-full bg-mint-400/5 blur-2xl" />

      {/* Abstract whistle / clip accent - top right */}
      <svg
        className="pointer-events-none fixed -right-16 -top-8 h-40 w-40 opacity-[0.08]"
        viewBox="0 0 60 80"
        fill="none"
      >
        <ellipse cx="30" cy="20" rx="8" ry="10" stroke="#5eead4" strokeWidth="1.5" />
        <rect x="22" y="28" width="16" height="40" rx="2" stroke="#5eead4" strokeWidth="1" />
        <path d="M22 38 L14 45 M38 38 L46 45" stroke="#5eead4" strokeWidth="1" />
      </svg>

      {/* Corner accents */}
      <svg
        className="pointer-events-none fixed -left-12 -top-12 h-32 w-32 opacity-15"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M0 40 Q 0 0 40 0 L100 0 L100 20 L30 20 Q 20 20 20 40 L20 100 L0 100 Z"
          stroke="url(#onboardingMint1)"
          strokeWidth="1"
          fill="none"
        />
        <defs>
          <linearGradient id="onboardingMint1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5eead4" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <svg
        className="pointer-events-none fixed -bottom-12 -right-12 h-32 w-32 rotate-180 opacity-15"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M0 40 Q 0 0 40 0 L100 0 L100 20 L30 20 Q 20 20 20 40 L20 100 L0 100 Z"
          stroke="url(#onboardingMint2)"
          strokeWidth="1"
          fill="none"
        />
        <defs>
          <linearGradient id="onboardingMint2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating dots */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-mint-400/20"
            style={{
              left: `${(i * 11 + 5) % 100}%`,
              top: `${(i * 17 + 10) % 100}%`,
            }}
          />
        ))}
      </div>
    </>
  );
}
