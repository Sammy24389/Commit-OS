"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import Link from "next/link";

const PROGRAM_TYPES = ["church", "coding", "study", "gym", "dieting", "finance", "custom"] as const;
const FREQUENCIES = ["daily", "weekly", "monthly"] as const;
const PENALTY_MODELS = ["daily_fine", "lump_sum"] as const;
const PENALTY_RECEIVERS = ["partner", "group_pool", "charity"] as const;

// Plan types: single = solo ($1/day fixed), duo/group = participant-decided
type PlanType = "single" | "duo" | "group";

export default function NewProgramPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [fetchingPlan, setFetchingPlan] = useState(true);
  const [userPlan, setUserPlan] = useState<any>(null);
    const [activeCount, setActiveCount] = useState(0);
    const [monthCount, setMonthCount] = useState(0);
    const [isLocked, setIsLocked] = useState(false);
    const [planType, setPlanType] = useState<PlanType>("single");
    const [form, setForm] = useState({
      name: "",
      description: "",
      program_type: "custom" as (typeof PROGRAM_TYPES)[number],
      start_date: new Date().toISOString().split("T")[0],
      end_date: "",
      checkin_frequency: "daily" as (typeof FREQUENCIES)[number],
      penalty_model: "daily_fine" as (typeof PENALTY_MODELS)[number],
      penalty_amount: 5,
      penalty_receiver: "partner" as (typeof PENALTY_RECEIVERS)[number],
      charity_name: "",
      grace_period_minutes: 60,
      max_participants: 1,
      is_real_money: false,
  commitment_amount: 0,
  checkin_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  checkin_window_start: "00:00",
  checkin_window_end: "23:59",
  });


    useEffect(() => {
      async function fetchPlan() {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setFetchingPlan(false);
          return;
        }

        // Fetch user subscription
        const { data: sub } = await supabase
          .from("user_subscriptions")
          .select("*, subscription_plans(*)")
          .eq("user_id", user.id)
          .eq("status", "active")
          .maybeSingle();

        let plan = sub?.subscription_plans;
        if (!plan) {
          // Default to Single plan if no active subscription found
          const { data: singlePlan } = await supabase.from("subscription_plans").select("*").eq("id", "single").single();
          plan = singlePlan;
        }
        setUserPlan(plan);

        // Check if any program is locked
        const { data: participants } = await supabase
          .from("program_participants")
          .select("is_locked")
          .eq("user_id", user.id)
          .eq("is_locked", true);
        
        if (participants && participants.length > 0) {
          setIsLocked(true);
        }

        // Count active programs where user is creator
        const { count: active } = await supabase
          .from("programs")
          .select("*", { count: "exact", head: true })
          .eq("creator_id", user.id)
          .in("status", ["pending", "active"]);

        setActiveCount(active || 0);

        // Count programs created in current month
        const firstOfMonth = new Date();
        firstOfMonth.setDate(1);
        firstOfMonth.setHours(0, 0, 0, 0);

        const { count: month } = await supabase
          .from("programs")
          .select("*", { count: "exact", head: true })
          .eq("creator_id", user.id)
          .gte("created_at", firstOfMonth.toISOString());
        
        setMonthCount(month || 0);
        setFetchingPlan(false);
      }
      fetchPlan();
    }, [supabase]);

  // When plan type changes, auto-set constraints
  function onPlanTypeChange(p: PlanType) {
    if (!userPlan) return;

    // Check if user has access to this plan type
    if (p === "duo" && userPlan.max_group_size < 2) {
      toast.error("Your current plan doesn't support Duo programs. Please upgrade.");
      return;
    }
    if (p === "group" && userPlan.max_group_size < 3) {
      toast.error("Your current plan doesn't support Group programs. Please upgrade.");
      return;
    }

    setPlanType(p);
    if (p === "single") {
      setForm((f) => ({
        ...f,
        penalty_amount: 1,
        penalty_model: "daily_fine",
        max_participants: 1,
        penalty_receiver: "partner",
        is_real_money: true,
      }));
    } else if (p === "duo") {
      setForm((f) => ({ ...f, max_participants: 2, penalty_amount: 5, is_real_money: false }));
    } else {
      setForm((f) => ({ ...f, max_participants: 10, penalty_amount: 5, is_real_money: false }));
    }
  }

  const isSingle = planType === "single";

  const update = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

    async function handleSubmit(e: React.FormEvent) {
      e.preventDefault();
      if (!form.end_date) {
        toast.error("Please set an end date");
        return;
      }

      if (isLocked) {
        toast.error("You have a locked program. Please settle your penalties before creating a new program.");
        return;
      }

      if (userPlan) {
        if (userPlan.id === "single" && monthCount >= 1) {
          toast.error("Free tier is limited to 1 program per month. Please upgrade for more.");
          return;
        }
        if (activeCount >= userPlan.max_programs) {
          toast.error(`You have reached your limit of ${userPlan.max_programs} active programs. Please upgrade your plan.`);
          return;
        }
      }

      setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Not authenticated");
      setLoading(false);
      return;
    }
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
const { data: program, error } = await supabase
.from("programs")
.insert({
creator_id: user.id,
name: form.name,
description: form.description || null,
program_type: form.program_type,
status: "active", // Start as active immediately for now
start_date: form.start_date,
end_date: form.end_date,
checkin_frequency: form.checkin_frequency,
penalty_model: form.penalty_model,
penalty_amount: Number(form.penalty_amount),
penalty_receiver: form.penalty_receiver,
charity_name: form.penalty_receiver === "charity" ? form.charity_name : null,
grace_period_minutes: Number(form.grace_period_minutes),
max_participants: Number(form.max_participants),
invite_code: inviteCode,
    is_real_money: form.is_real_money,
    commitment_amount: Number(form.commitment_amount),
    checkin_days: form.checkin_days,
    checkin_window_start: form.checkin_window_start + ":00",
    checkin_window_end: form.checkin_window_end + ":00",
  })

.select()
.single();
if (error) {
toast.error(error.message);
setLoading(false);
return;
}

// Deduct commitment from creator's wallet if real money
if (form.is_real_money && Number(form.commitment_amount) > 0) {
const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", user.id).single();
const currentBal = profile?.wallet_balance ?? 0;
const commitment = Number(form.commitment_amount);

if (currentBal < commitment) {
// Delete program since commitment failed
await supabase.from("programs").delete().eq("id", program.id);
toast.error("Insufficient wallet balance for commitment deposit. Please top up first.");
setLoading(false);
return;
}

const newBal = currentBal - commitment;
await supabase.from("profiles").update({ wallet_balance: newBal }).eq("id", user.id);
await supabase.from("wallet_transactions").insert({
user_id: user.id,
type: "penalty_debit",
amount: -commitment,
balance_before: currentBal,
balance_after: newBal,
description: `Commitment deposit for program "${program.name}" (Creator)`,
reference_id: program.id,
reference_type: "program",
status: "completed",
is_virtual: false,
});
}

await supabase.from("program_participants").insert({
program_id: program.id,
user_id: user.id,
role: "creator",
status: "active",
});
    toast.success("Program created!");
    router.push(`/programs/${program.id}`);
  }

  const inputCls =
    "w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors";

  if (fetchingPlan) {
    return (
      <div className="flex items-center justify-center h-full py-20">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <Link href="/programs" className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Programs
      </Link>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">New Program</h1>
        <p className="text-zinc-400 mt-1">Set up your accountability commitment.</p>
          {userPlan && (
            <div className="mt-4 flex flex-col gap-2">
              <div className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg inline-flex items-center gap-2 text-xs text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                Current Plan: <span className="text-white font-semibold">{userPlan.name}</span>
                <span className="mx-1">|</span>
                Active: <span className="text-white font-semibold">{activeCount} / {userPlan.max_programs}</span>
                {userPlan.id === "single" && (
                  <>
                    <span className="mx-1">|</span>
                    This Month: <span className={`${monthCount >= 1 ? "text-red-400" : "text-white"} font-semibold`}>{monthCount} / 1</span>
                  </>
                )}
              </div>
              {isLocked && (
                <div className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-xs text-red-400">
                  <Lock className="w-3.5 h-3.5" />
                  Your account is locked due to unpaid penalties. Settle them to create new programs.
                </div>
              )}
              {userPlan.id === "single" && monthCount >= 1 && (
                <div className="px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center gap-2 text-xs text-amber-400">
                  <Lock className="w-3.5 h-3.5" />
                  Monthly limit reached for Free tier.
                </div>
              )}
            </div>
          )}
        </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Plan Type Selector */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-3">
          <h2 className="font-semibold text-white">Program Type</h2>
          <p className="text-zinc-500 text-xs">Single programs have a fixed $1/day penalty. Duo and Group programs let participants decide.</p>
          <div className="grid grid-cols-3 gap-2">
            {(["single", "duo", "group"] as PlanType[]).map((p) => {
              const hasAccess =
                p === "single" ||
                (p === "duo" && userPlan?.max_group_size >= 2) ||
                (p === "group" && userPlan?.max_group_size >= 3);

              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPlanTypeChange(p)}
                  className={`relative py-3 rounded-xl text-sm font-semibold border transition-all capitalize flex flex-col items-center gap-1 ${
                    planType === p
                      ? "bg-amber-500 border-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                      : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                  } ${!hasAccess ? "opacity-60 grayscale-[0.5]" : ""}`}
                >
                  {!hasAccess && (
                    <div className="absolute top-1.5 right-1.5">
                      <Lock className="w-3 h-3 text-zinc-500" />
                    </div>
                  )}
                  {p === "single" ? "👤" : p === "duo" ? "👥" : "👨‍👩‍👧‍👦"}
                  <span>{p.charAt(0).toUpperCase() + p.slice(1)}</span>
                  <span className={`text-[10px] font-normal ${planType === p ? "text-black/70" : "text-zinc-600"}`}>
                    {p === "single" ? "$1/day fixed" : p === "duo" ? "2 people" : "3–50 people"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Basic Info</h2>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Program Name *</label>
            <input value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder="e.g. Daily Gym Commitment" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              placeholder="Describe your commitment..."
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors resize-none"
            />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Program Type</label>
            <select value={form.program_type} onChange={(e) => update("program_type", e.target.value)} className={inputCls}>
              {PROGRAM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

          <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-white">Schedule</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Start Date *</label>
                <input type="date" value={form.start_date} onChange={(e) => update("start_date", e.target.value)} required className={inputCls} />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">End Date *</label>
                <input type="date" value={form.end_date} onChange={(e) => update("end_date", e.target.value)} required className={inputCls} />
              </div>
            </div>
            
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Check-in Days</label>
              <div className="flex flex-wrap gap-2">
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => {
                  const isSelected = form.checkin_days.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => {
                        const newDays = isSelected
                          ? form.checkin_days.filter((d) => d !== day)
                          : [...form.checkin_days, day];
                        update("checkin_days", newDays);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isSelected
                          ? "bg-amber-500 border-amber-500 text-black"
                          : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Window Start</label>
                <input
                  type="time"
                  value={form.checkin_window_start}
                  onChange={(e) => update("checkin_window_start", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Window End</label>
                <input
                  type="time"
                  value={form.checkin_window_end}
                  onChange={(e) => update("checkin_window_end", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Check-in Frequency</label>

            <div className="grid grid-cols-3 gap-2">
              {FREQUENCIES.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => update("checkin_frequency", f)}
                  className={`py-2.5 rounded-xl text-sm font-medium border transition-colors capitalize ${
                    form.checkin_frequency === f ? "bg-amber-500 border-amber-500 text-black font-bold" : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Grace Period (minutes)</label>
            <input
              type="number"
              value={form.grace_period_minutes}
              onChange={(e) => update("grace_period_minutes", e.target.value)}
              min={0}
              max={1440}
              className={inputCls}
            />
          </div>
        </div>

        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Penalties</h2>
            {isSingle && <span className="text-xs bg-amber-900/30 text-amber-400 border border-amber-800/40 px-2.5 py-1 rounded-full font-medium">$1/day — system enforced</span>}
          </div>

            {isSingle ? (
              <div className="bg-zinc-900/60 border border-zinc-700/50 rounded-xl p-4 space-y-2">
                <p className="text-zinc-400 text-sm">
                  For Single programs, the penalty is automatically set to <span className="text-amber-400 font-semibold">$1 per missed check-in</span>.
                </p>
                <p className="text-zinc-500 text-xs">Miss a check-in → Program is locked. Pay $1.00 to unlock and continue. No auto-deductions.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-700/50 rounded-xl mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Use Real Money</h3>
                    <p className="text-xs text-zinc-500">Enable this to process payments via Google/Apple Pay.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => update("is_real_money", !form.is_real_money)}
                    className={`w-12 h-6 rounded-full p-1 transition-colors ${form.is_real_money ? "bg-amber-500" : "bg-zinc-700"}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${form.is_real_money ? "translate-x-6" : ""}`} />
                  </button>
                </div>

                {form.is_real_money && (
                  <div className="bg-amber-900/10 border border-amber-500/20 rounded-xl p-4 mb-4">
                    <label className="block text-sm text-amber-400 font-medium mb-1.5">Commitment Deposit ($)</label>
                    <input
                      type="number"
                      value={form.commitment_amount}
                      onChange={(e) => update("commitment_amount", e.target.value)}
                      min={0}
                      step={1}
                      className="w-full bg-zinc-950 border border-amber-500/30 text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500"
                    />
                    <p className="text-[10px] text-amber-500/70 mt-1.5 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Each participant must deposit this amount to join.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Penalty Model</label>
                <div className="grid grid-cols-2 gap-2">
                  {PENALTY_MODELS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => update("penalty_model", m)}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                        form.penalty_model === m ? "bg-amber-500 border-amber-500 text-black font-bold" : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                      }`}
                    >
                      {m === "daily_fine" ? "Daily Fine" : "Lump Sum"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Penalty Amount ($) — agreed by all participants</label>
                <input type="number" value={form.penalty_amount} onChange={(e) => update("penalty_amount", e.target.value)} min={1} step={0.5} className={inputCls} />
                <p className="text-zinc-600 text-xs mt-1">Participants set this amount when creating the program. All members commit to it on joining.</p>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Penalty Goes To</label>
                <div className="grid grid-cols-3 gap-2">
                  {PENALTY_RECEIVERS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => update("penalty_receiver", r)}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-colors capitalize ${
                        form.penalty_receiver === r ? "bg-amber-500 border-amber-500 text-black font-bold" : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
                      }`}
                    >
                      {r === "group_pool" ? "Pool" : r}
                    </button>
                  ))}
                </div>
              </div>
              {form.penalty_receiver === "charity" && (
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Charity Name</label>
                  <input value={form.charity_name} onChange={(e) => update("charity_name", e.target.value)} placeholder="e.g. Red Cross" className={inputCls} />
                </div>
              )}
            </>
          )}
        </div>

        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Participants</h2>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Max Participants</label>
            <input
              type="number"
              value={form.max_participants}
              onChange={(e) => update("max_participants", e.target.value)}
              min={isSingle ? 1 : planType === "duo" ? 2 : 2}
              max={isSingle ? 1 : planType === "duo" ? 2 : userPlan?.max_group_size || 50}
              readOnly={isSingle || planType === "duo"}
              className={`${inputCls} ${isSingle || planType === "duo" ? "opacity-50 cursor-not-allowed" : ""}`}
            />
            <p className="text-zinc-600 text-xs mt-1">
              {isSingle
                ? "Single: solo only (1 participant)"
                : planType === "duo"
                ? "Duo: exactly 2 participants"
                : `Group: 2–${userPlan?.max_group_size || 50} participants`}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-base shadow-[0_10px_20px_rgba(245,158,11,0.15)] active:scale-[0.98]"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Create Program
        </button>
      </form>
    </div>
  );
}
