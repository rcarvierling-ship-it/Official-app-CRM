"use client";

export default function LandingGraphics() {
  return (
    <>
      {/* Base gradient mesh - subtle pulse */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(94,234,212,0.08),transparent_50%)] animate-pulse-subtle" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_50%,rgba(94,234,212,0.04),transparent_50%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_30%_at_20%_80%,rgba(45,212,191,0.05),transparent_50%)]" />

      {/* Grid pattern */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(94,234,212,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(94,234,212,0.5)_1px,transparent_1px)`,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Floating orbs - subtle parallax motion */}
      <div className="pointer-events-none fixed left-1/4 top-1/3 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-mint-500/5 blur-3xl animate-float" />
      <div className="pointer-events-none fixed bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-mint-400/5 blur-3xl animate-float-slow" />
      <div className="pointer-events-none fixed right-1/3 top-2/3 h-48 w-48 rounded-full bg-mint-500/8 blur-2xl animate-float" style={{ animationDelay: "2s" }} />

      {/* Abstract court lines - sports vibe */}
      <svg
        className="pointer-events-none fixed -right-32 top-1/2 h-[600px] w-[600px] -translate-y-1/2 text-mint-400 opacity-[0.06]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="1" />
        <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="0.5" />
        <line x1="100" y1="20" x2="100" y2="180" stroke="currentColor" strokeWidth="0.5" />
        <path
          d="M20 100 Q 100 60 180 100"
          stroke="currentColor"
          strokeWidth="0.5"
          fill="none"
        />
        <path
          d="M20 100 Q 100 140 180 100"
          stroke="currentColor"
          strokeWidth="0.5"
          fill="none"
        />
      </svg>

      {/* Corner accent - top left */}
      <svg
        className="pointer-events-none fixed -left-20 -top-20 h-64 w-64 opacity-20"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M0 0 L100 0 L100 20 L20 20 L20 100 L0 100 Z"
          stroke="url(#mintGrad)"
          strokeWidth="1"
          fill="none"
        />
        <defs>
          <linearGradient id="mintGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5eead4" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Corner accent - bottom right */}
      <svg
        className="pointer-events-none fixed -bottom-20 -right-20 h-64 w-64 rotate-180 opacity-20"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M0 0 L100 0 L100 20 L20 20 L20 100 L0 100 Z"
          stroke="url(#mintGrad2)"
          strokeWidth="1"
          fill="none"
        />
        <defs>
          <linearGradient id="mintGrad2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating dots - staggered fade for depth */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-mint-400/30 animate-fade-in"
            style={{
              left: `${(i * 7 + 10) % 100}%`,
              top: `${(i * 13 + 20) % 100}%`,
              animationDelay: `${i * 80}ms`,
            }}
          />
        ))}
      </div>
    </>
  );
}
