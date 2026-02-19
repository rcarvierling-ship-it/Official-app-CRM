"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/types/database";
import OnboardingGraphics from "./OnboardingGraphics";

const ROLES: { value: Role; label: string; icon: string }[] = [
  { value: "league_admin", label: "I manage a League", icon: "🏆" },
  { value: "school_admin", label: "I manage a School / Athletic Department", icon: "🏫" },
  { value: "coach", label: "I'm a Coach", icon: "📋" },
  { value: "official", label: "I'm an Official / Referee", icon: "👟" },
  { value: "scorekeeper", label: "I'm a Scorekeeper", icon: "📊" },
  { value: "fan", label: "I'm a Parent / Fan", icon: "👀" },
];

const SPORTS = ["Basketball", "Soccer", "Volleyball", "Baseball", "Softball", "Football", "Hockey", "Other"];
const COMMON_TIMEZONES = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Phoenix"];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<Role | null>(null);

  // Tenant
  const [tenantName, setTenantName] = useState("");
  const [primarySport, setPrimarySport] = useState("");
  const [mascot, setMascot] = useState("");
  const [timezone, setTimezone] = useState("America/New_York");
  const [joinMethod, setJoinMethod] = useState<"invite" | "request">("invite");
  const [inviteCode, setInviteCode] = useState("");
  const [orgSlug, setOrgSlug] = useState("");

  // Profile
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [certLevel, setCertLevel] = useState("");
  const [primarySports, setPrimarySports] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const isAdmin = role === "league_admin" || role === "school_admin";
  const needsTenant = role && ["coach", "official", "scorekeeper"].includes(role);
  const isFan = role === "fan";

  const totalSteps = isFan ? 2 : 3;
  const currentStepLabel = step === 1 ? "Role" : step === 2 ? (needsTenant && !isFan ? "Organization" : "Profile") : "Profile";

  function canProceedStep1() {
    return !!role;
  }

  function canProceedStep2() {
    if (isFan) return !!fullName.trim();
    if (isAdmin) {
      if (!tenantName.trim()) return false;
      if (role === "league_admin" && !primarySport) return false;
      return true;
    }
    if (needsTenant) {
      if (joinMethod === "invite") return !!inviteCode.trim();
      return !!orgSlug.trim();
    }
    return true;
  }

  function canProceedStep3() {
    if (!fullName.trim()) return false;
    if (role === "official" && !phone.trim()) return false;
    return true;
  }

  function canFinish() {
    if (step === 1) return canProceedStep1();
    if (step === 2) {
      if (isFan) return canProceedStep2();
      return canProceedStep2();
    }
    return canProceedStep3();
  }

  function goNext() {
    if (step === 1 && canProceedStep1()) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (isFan && canProceedStep2()) {
        handleFinish();
        return;
      }
      if (canProceedStep2()) setStep(3);
      return;
    }
    if (step === 3 && canProceedStep3()) handleFinish();
  }

  async function handleFinish() {
    if (!role) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          tenantName: tenantName.trim() || undefined,
          primarySport: primarySport || undefined,
          mascot: mascot.trim() || undefined,
          timezone,
          joinMethod: needsTenant ? joinMethod : undefined,
          inviteCode: inviteCode.trim() || undefined,
          orgSlug: orgSlug.trim() || undefined,
          fullName: fullName.trim() || undefined,
          phone: phone.trim() || undefined,
          certLevel: certLevel.trim() || undefined,
          primarySports,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");

      const target = data.redirect ?? "/dashboard";
      router.push(target);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const stepNum = step;
  const isProfileStep = (isFan && step === 2) || (!isFan && step === 3);
  const isLastStep = (isFan && step === 2) || (!isFan && step === 3);

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center bg-[#030712] px-4 py-8 sm:min-h-screen sm:py-12">
      <OnboardingGraphics />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-white sm:text-2xl">
            The Official App
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Under 90 seconds to get started
          </p>
        </div>

        <div className="mb-6 flex gap-1">
          {[...Array(totalSteps)].map((_, i) => {
            const s = i + 1;
            const isActive = step >= s;
            return (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition ${
                  isActive ? "bg-mint-500" : "bg-white/10"
                }`}
              />
            );
          })}
        </div>

        <div className="min-h-[220px]">
          {/* Step 1: Role */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                How will you use The Official App?
              </h2>
              <div className="grid gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`flex items-center gap-4 rounded-xl border-2 p-4 text-left transition ${
                      role === r.value
                        ? "border-mint-500 bg-mint-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span className="text-2xl">{r.icon}</span>
                    <span className={`font-medium ${role === r.value ? "text-white" : "text-slate-300"}`}>
                      {r.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Tenant (or Profile for Fan) */}
          {step === 2 && (
            <div className="space-y-5">
              {isFan ? (
                <>
                  <h2 className="text-base font-semibold text-white sm:text-lg">
                    Almost done
                  </h2>
                  <p className="text-sm text-slate-400">
                    You can view public schedules. Add your name to personalize.
                  </p>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                    />
                  </div>
                </>
              ) : isAdmin ? (
                <>
                  <h2 className="text-base font-semibold text-white sm:text-lg">
                    {role === "league_admin" ? "Create your league" : "Create your school"}
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        {role === "league_admin" ? "League name" : "School name"} *
                      </label>
                      <input
                        type="text"
                        value={tenantName}
                        onChange={(e) => setTenantName(e.target.value)}
                        placeholder={role === "league_admin" ? "e.g. Metro League" : "e.g. Lincoln High"}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                      />
                    </div>
                    {role === "league_admin" && (
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Primary sport *
                        </label>
                        <select
                          value={primarySport}
                          onChange={(e) => setPrimarySport(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                        >
                          <option value="">Select sport</option>
                          {SPORTS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {role === "school_admin" && (
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Mascot <span className="text-slate-500">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={mascot}
                          onChange={(e) => setMascot(e.target.value)}
                          placeholder="e.g. Eagles"
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                        />
                      </div>
                    )}
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Timezone
                      </label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                      >
                        {COMMON_TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz.replace("America/", "")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              ) : needsTenant ? (
                <>
                  <h2 className="text-base font-semibold text-white sm:text-lg">
                    Join your organization
                  </h2>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setJoinMethod("invite")}
                        className={`flex-1 rounded-lg py-2.5 text-sm font-medium ${
                          joinMethod === "invite"
                            ? "bg-mint-500 text-slate-900"
                            : "bg-white/5 text-slate-400 hover:bg-white/10"
                        }`}
                      >
                        I have an invite code
                      </button>
                      <button
                        type="button"
                        onClick={() => setJoinMethod("request")}
                        className={`flex-1 rounded-lg py-2.5 text-sm font-medium ${
                          joinMethod === "request"
                            ? "bg-mint-500 text-slate-900"
                            : "bg-white/5 text-slate-400 hover:bg-white/10"
                        }`}
                      >
                        Request access
                      </button>
                    </div>
                    {joinMethod === "invite" ? (
                      <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="Enter invite code"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                      />
                    ) : (
                      <input
                        type="text"
                        value={orgSlug}
                        onChange={(e) => setOrgSlug(e.target.value)}
                        placeholder="e.g. metro-league or Lincoln High"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                      />
                    )}
                    {joinMethod === "request" && (
                      <p className="text-xs text-slate-500">
                        Admins will approve your request. You&apos;ll get access once approved.
                      </p>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* Step 3: Profile (non-fan) */}
          {step === 3 && !isFan && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                Almost done
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Full name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Phone {role === "official" ? "*" : <span className="text-slate-500">(optional)</span>}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="For officials: required for assignments"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                  />
                </div>
                {role === "official" && (
                  <>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Certification level
                      </label>
                      <input
                        type="text"
                        value={certLevel}
                        onChange={(e) => setCertLevel(e.target.value)}
                        placeholder="e.g. State certified"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-2 focus:ring-mint-500/20"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-300">
                        Primary sport(s)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {SPORTS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() =>
                              setPrimarySports((prev) =>
                                prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                              )
                            }
                            className={`rounded-full px-3 py-1.5 text-sm transition ${
                              primarySports.includes(s)
                                ? "bg-mint-500 text-slate-900"
                                : "bg-white/10 text-slate-400 hover:bg-white/20"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8 flex gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.08]"
            >
              Back
            </button>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={goNext}
            disabled={
              (step === 1 && !canProceedStep1()) ||
              (step === 2 && !isFan && !canProceedStep2()) ||
              (step === 2 && isFan && !fullName.trim()) ||
              (step === 3 && !canProceedStep3()) ||
              loading
            }
            className="flex-1 rounded-xl bg-mint-500 py-3.5 font-semibold text-slate-950 transition hover:bg-mint-400 disabled:opacity-50 disabled:hover:bg-mint-500"
          >
            {loading ? "Finishing..." : isLastStep ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
