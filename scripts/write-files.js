const fs = require('fs');
const path = require('path');

function w(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Written:', filePath);
}

// ===== LANDING PAGE =====
w('src/app/page.tsx', `import Link from "next/link";
import { Shield, Target, Zap, Users, TrendingUp, ArrowRight, CheckCircle } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">CommitOS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-zinc-400 hover:text-white text-sm transition-colors">Sign in</Link>
            <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">Get started</Link>
          </div>
        </div>
      </nav>
      <section className="px-6 py-24 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-950/50 border border-indigo-800/50 rounded-full px-4 py-1.5 text-sm text-indigo-400 mb-8">
            <Zap className="w-3.5 h-3.5" /> Financial accountability that works
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
            Commit. Or <span className="text-indigo-400">pay the price.</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            CommitOS enforces your goals with real financial consequences. Miss a check-in and lose money.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3.5 rounded-xl text-lg transition-colors flex items-center gap-2">
              Start for free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/login" className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium px-8 py-3.5 rounded-xl text-lg transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </section>
      <section className="px-6 py-20 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-900/50 border border-indigo-800/50 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Create a Program</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">Define your goal, check-in frequency, penalty amount, and who gets the penalty money.</p>
            </div>
            <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-xl bg-violet-900/50 border border-violet-800/50 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Invite Partners</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">Go solo or invite accountability partners. Group pools distribute penalties among members.</p>
            </div>
            <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-xl bg-purple-900/50 border border-purple-800/50 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Track Progress</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">Check in daily, weekly, or monthly. Build streaks and hit your goals.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="px-6 py-20 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Built for every commitment</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12">
            {["Church Attendance","Coding Practice","Study Sessions","Gym & Fitness","Dieting","Financial Goals"].map((type) => (
              <div key={type} className="bg-[#111118] border border-zinc-800 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-indigo-400 shrink-0" />
                <span className="text-zinc-300 text-sm font-medium">{type}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <footer className="border-t border-zinc-800/50 px-6 py-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm">CommitOS</span>
          </div>
          <p className="text-zinc-500 text-sm">Built for people who keep their word.</p>
        </div>
      </footer>
    </div>
  );
}
`);

// ===== DASHBOARD LAYOUT =====
w('src/app/(dashboard)/layout.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">
      <Sidebar profile={profile} />
      <main className="flex-1 min-w-0 ml-0 lg:ml-64">
        {children}
      </main>
    </div>
  );
}
`);

// ===== DASHBOARD PAGE =====
w('src/app/(dashboard)/dashboard/page.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Target, Wallet, Bell, TrendingUp, Plus, ArrowRight, CheckCircle, XCircle, Clock } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [
    { data: profile },
    { data: programs },
    { data: notifications },
    { data: recentCheckins },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("programs")
      .select("*, program_participants!inner(*)")
      .eq("program_participants.user_id", user.id)
      .in("status", ["active", "pending"])
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .eq("read", false)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("checkins")
      .select("*, programs(name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const activePrograms = programs?.length ?? 0;
  const walletBalance = profile?.wallet_balance ?? 0;
  const unreadNotifications = notifications?.length ?? 0;

  const statusIcon = (status: string) => {
    if (status === "submitted") return <CheckCircle className="w-4 h-4 text-green-400" />;
    if (status === "defaulted") return <XCircle className="w-4 h-4 text-red-400" />;
    return <Clock className="w-4 h-4 text-yellow-400" />;
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Good morning, {profile?.full_name?.split(" ")[0] ?? "there"}
        </h1>
        <p className="text-zinc-400 mt-1">Here&apos;s your accountability overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Active Programs", value: activePrograms, icon: Target, color: "indigo" },
          { label: "Wallet Balance", value: \`\$\${walletBalance.toFixed(2)}\`, icon: Wallet, color: "green" },
          { label: "Notifications", value: unreadNotifications, icon: Bell, color: "yellow" },
          { label: "Total Check-ins", value: recentCheckins?.filter((c) => c.status === "submitted").length ?? 0, icon: TrendingUp, color: "purple" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-zinc-400 text-sm">{label}</span>
              <div className={\`w-8 h-8 rounded-lg bg-\${color}-900/50 flex items-center justify-center\`}>
                <Icon className={\`w-4 h-4 text-\${color}-400\`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Active Programs */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Active Programs</h2>
            <Link href="/programs/new" className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" /> New
            </Link>
          </div>
          {programs && programs.length > 0 ? (
            <div className="space-y-3">
              {programs.map((p) => (
                <Link key={p.id} href={\`/programs/\${p.id}\`} className="block bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/50 rounded-xl p-4 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white text-sm">{p.name}</p>
                      <p className="text-zinc-500 text-xs mt-0.5 capitalize">{p.checkin_frequency} · {p.status}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-600" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No active programs</p>
              <Link href="/programs/new" className="mt-3 inline-block text-indigo-400 hover:text-indigo-300 text-sm font-medium">Create your first program</Link>
            </div>
          )}
        </div>

        {/* Recent Check-ins */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Recent Check-ins</h2>
            <Link href="/checkin" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">View all</Link>
          </div>
          {recentCheckins && recentCheckins.length > 0 ? (
            <div className="space-y-3">
              {recentCheckins.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3">
                  <div className="flex items-center gap-3">
                    {statusIcon(c.status)}
                    <div>
                      <p className="text-sm font-medium text-white">{(c as any).programs?.name ?? "Program"}</p>
                      <p className="text-xs text-zinc-500">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</p>
                    </div>
                  </div>
                  <span className={\`text-xs px-2 py-0.5 rounded-full \${
                    c.status === "submitted" ? "bg-green-900/50 text-green-400" :
                    c.status === "defaulted" ? "bg-red-900/50 text-red-400" :
                    "bg-yellow-900/50 text-yellow-400"
                  }\`}>{c.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No check-ins yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
`);

// ===== PROGRAMS LIST PAGE =====
w('src/app/(dashboard)/programs/page.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Target, Calendar, Users, DollarSign, ArrowRight } from "lucide-react";

export default async function ProgramsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: programs } = await supabase
    .from("programs")
    .select("*, program_participants!inner(user_id, role, total_checkins, current_streak)")
    .eq("program_participants.user_id", user.id)
    .order("created_at", { ascending: false });

  const statusColor = (s: string) => {
    if (s === "active") return "bg-green-900/50 text-green-400 border-green-800/50";
    if (s === "pending") return "bg-yellow-900/50 text-yellow-400 border-yellow-800/50";
    if (s === "completed") return "bg-blue-900/50 text-blue-400 border-blue-800/50";
    return "bg-zinc-800 text-zinc-400 border-zinc-700";
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Programs</h1>
          <p className="text-zinc-400 mt-1">Manage your accountability programs.</p>
        </div>
        <Link href="/programs/new" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors text-sm">
          <Plus className="w-4 h-4" /> New Program
        </Link>
      </div>

      {programs && programs.length > 0 ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {programs.map((program) => {
            const myParticipation = (program.program_participants as any[])?.[0];
            return (
              <Link key={program.id} href={\`/programs/\${program.id}\`} className="block bg-[#111118] border border-zinc-800 rounded-2xl p-5 hover:border-zinc-600 transition-colors group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{program.name}</p>
                    <p className="text-zinc-500 text-xs mt-0.5 capitalize">{program.program_type}</p>
                  </div>
                  <span className={\`text-xs px-2 py-0.5 rounded-full border ml-2 \${statusColor(program.status)}\`}>{program.status}</span>
                </div>
                {program.description && (
                  <p className="text-zinc-400 text-sm mb-4 line-clamp-2">{program.description}</p>
                )}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="capitalize">{program.checkin_frequency}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>\${program.penalty_amount} penalty</span>
                  </div>
                  {myParticipation && (
                    <>
                      <div className="flex items-center gap-2 text-zinc-400 text-xs">
                        <Target className="w-3.5 h-3.5" />
                        <span>{myParticipation.total_checkins} check-ins</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-400 text-xs">
                        <Users className="w-3.5 h-3.5" />
                        <span>Streak: {myParticipation.current_streak}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex items-center justify-end text-indigo-400 group-hover:text-indigo-300 transition-colors">
                  <span className="text-xs font-medium">View details</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center bg-[#111118] border border-zinc-800 rounded-2xl p-16 text-center">
          <Target className="w-14 h-14 text-zinc-700 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No programs yet</h3>
          <p className="text-zinc-400 text-sm mb-6 max-w-xs">Create your first accountability program and start committing to your goals.</p>
          <Link href="/programs/new" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2.5 rounded-xl transition-colors text-sm">
            <Plus className="w-4 h-4" /> Create Program
          </Link>
        </div>
      )}
    </div>
  );
}
`);

// ===== NEW PROGRAM PAGE =====
w('src/app/(dashboard)/programs/new/page.tsx', `"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

const PROGRAM_TYPES = ["church","coding","study","gym","dieting","finance","custom"] as const;
const FREQUENCIES = ["daily","weekly","monthly"] as const;
const PENALTY_MODELS = ["daily_fine","lump_sum"] as const;
const PENALTY_RECEIVERS = ["partner","group_pool","charity"] as const;

export default function NewProgramPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    program_type: "custom" as typeof PROGRAM_TYPES[number],
    start_date: new Date().toISOString().split("T")[0],
    end_date: "",
    checkin_frequency: "daily" as typeof FREQUENCIES[number],
    penalty_model: "daily_fine" as typeof PENALTY_MODELS[number],
    penalty_amount: 5,
    penalty_receiver: "partner" as typeof PENALTY_RECEIVERS[number],
    charity_name: "",
    grace_period_minutes: 60,
    max_participants: 2,
  });

  const update = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.end_date) { toast.error("Please set an end date"); return; }
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Not authenticated"); setLoading(false); return; }

    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data: program, error } = await supabase
      .from("programs")
      .insert({
        creator_id: user.id,
        name: form.name,
        description: form.description || null,
        program_type: form.program_type,
        status: "pending",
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
      })
      .select()
      .single();

    if (error) { toast.error(error.message); setLoading(false); return; }

    // Add creator as participant
    await supabase.from("program_participants").insert({
      program_id: program.id,
      user_id: user.id,
      role: "creator",
      status: "active",
    });

    toast.success("Program created!");
    router.push(\`/programs/\${program.id}\`);
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <div className="mb-8">
        <Link href="/programs" className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Programs
        </Link>
        <h1 className="text-2xl font-bold text-white">New Program</h1>
        <p className="text-zinc-400 mt-1">Set up your accountability commitment.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Basic Info</h2>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Program Name *</label>
            <input value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder="e.g. Daily Gym Commitment"
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => update("description", e.target.value)} rows={3} placeholder="Describe your commitment..."
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Program Type</label>
            <select value={form.program_type} onChange={(e) => update("program_type", e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
              {PROGRAM_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {/* Schedule */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Schedule</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Start Date *</label>
              <input type="date" value={form.start_date} onChange={(e) => update("start_date", e.target.value)} required
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">End Date *</label>
              <input type="date" value={form.end_date} onChange={(e) => update("end_date", e.target.value)} required
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Check-in Frequency</label>
            <div className="grid grid-cols-3 gap-2">
              {FREQUENCIES.map((f) => (
                <button key={f} type="button" onClick={() => update("checkin_frequency", f)}
                  className={\`py-2 rounded-xl text-sm font-medium border transition-colors capitalize \${form.checkin_frequency === f ? "bg-indigo-600 border-indigo-500 text-white" : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500"}\`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Grace Period (minutes)</label>
            <input type="number" value={form.grace_period_minutes} onChange={(e) => update("grace_period_minutes", e.target.value)} min={0} max={1440}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
        </div>

        {/* Penalties */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Penalties</h2>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Penalty Model</label>
            <div className="grid grid-cols-2 gap-2">
              {PENALTY_MODELS.map((m) => (
                <button key={m} type="button" onClick={() => update("penalty_model", m)}
                  className={\`py-2 rounded-xl text-sm font-medium border transition-colors \${form.penalty_model === m ? "bg-indigo-600 border-indigo-500 text-white" : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500"}\`}>
                  {m === "daily_fine" ? "Daily Fine" : "Lump Sum"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Penalty Amount ($)</label>
            <input type="number" value={form.penalty_amount} onChange={(e) => update("penalty_amount", e.target.value)} min={1} step={0.5}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Penalty Goes To</label>
            <div className="grid grid-cols-3 gap-2">
              {PENALTY_RECEIVERS.map((r) => (
                <button key={r} type="button" onClick={() => update("penalty_receiver", r)}
                  className={\`py-2 rounded-xl text-sm font-medium border transition-colors capitalize \${form.penalty_receiver === r ? "bg-indigo-600 border-indigo-500 text-white" : "bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500"}\`}>
                  {r === "group_pool" ? "Group Pool" : r}
                </button>
              ))}
            </div>
          </div>
          {form.penalty_receiver === "charity" && (
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Charity Name</label>
              <input value={form.charity_name} onChange={(e) => update("charity_name", e.target.value)} placeholder="e.g. Red Cross"
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          )}
        </div>

        {/* Participants */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white">Participants</h2>
          <div>
            <label className="block text-sm text-zinc-400 mb-1.5">Max Participants</label>
            <input type="number" value={form.max_participants} onChange={(e) => update("max_participants", e.target.value)} min={1} max={50}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Create Program
        </button>
      </form>
    </div>
  );
}
`);

// ===== PROGRAM DETAIL PAGE =====
w('src/app/(dashboard)/programs/[id]/page.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, DollarSign, Users, Copy, Target, CheckCircle, XCircle, Clock } from "lucide-react";
import ProgramActions from "@/components/ProgramActions";

export default async function ProgramDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: program } = await supabase.from("programs").select("*").eq("id", id).single();
  if (!program) notFound();

  const [{ data: participants }, { data: checkins }] = await Promise.all([
    supabase.from("program_participants").select("*, profiles(full_name, email, avatar_url)").eq("program_id", id).eq("status", "active"),
    supabase.from("checkins").select("*").eq("program_id", id).eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);

  const myParticipant = participants?.find((p) => p.user_id === user.id);
  const isCreator = program.creator_id === user.id;

  const statusColor = (s: string) => {
    if (s === "active") return "bg-green-900/50 text-green-400 border border-green-800/50";
    if (s === "pending") return "bg-yellow-900/50 text-yellow-400 border border-yellow-800/50";
    if (s === "completed") return "bg-blue-900/50 text-blue-400 border border-blue-800/50";
    return "bg-zinc-800 text-zinc-400 border border-zinc-700";
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <Link href="/programs" className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Programs
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-white">{program.name}</h1>
            <span className={\`text-xs px-2.5 py-1 rounded-full \${statusColor(program.status)}\`}>{program.status}</span>
          </div>
          {program.description && <p className="text-zinc-400 text-sm">{program.description}</p>}
        </div>
        <ProgramActions programId={program.id} isCreator={isCreator} status={program.status} inviteCode={program.invite_code} />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Check-ins", value: myParticipant?.total_checkins ?? 0, icon: Target },
          { label: "Current Streak", value: myParticipant?.current_streak ?? 0, icon: CheckCircle },
          { label: "Defaults", value: myParticipant?.total_defaults ?? 0, icon: XCircle },
          { label: "Penalty/miss", value: \`\$\${program.penalty_amount}\`, icon: DollarSign },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-xl p-4 text-center">
            <Icon className="w-5 h-5 text-zinc-500 mx-auto mb-2" />
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-zinc-500 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Program details */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Program Details</h2>
          <div className="space-y-3">
            {[
              { icon: Calendar, label: "Frequency", value: program.checkin_frequency },
              { icon: Calendar, label: "Starts", value: new Date(program.start_date).toLocaleDateString() },
              { icon: Calendar, label: "Ends", value: new Date(program.end_date).toLocaleDateString() },
              { icon: DollarSign, label: "Penalty Model", value: program.penalty_model === "daily_fine" ? "Daily Fine" : "Lump Sum" },
              { icon: Users, label: "Penalty Receiver", value: program.penalty_receiver === "group_pool" ? "Group Pool" : program.penalty_receiver },
              { icon: Users, label: "Max Participants", value: program.max_participants },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400 text-sm">
                  <Icon className="w-4 h-4" />{label}
                </div>
                <span className="text-white text-sm font-medium capitalize">{value}</span>
              </div>
            ))}
          </div>

          {program.invite_code && (
            <div className="mt-6 pt-4 border-t border-zinc-800">
              <p className="text-zinc-400 text-xs mb-2">Invite Code</p>
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5">
                <code className="text-indigo-400 font-mono font-bold text-lg tracking-widest flex-1">{program.invite_code}</code>
                <Copy className="w-4 h-4 text-zinc-500" />
              </div>
            </div>
          )}
        </div>

        {/* Participants */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Participants ({participants?.length ?? 0})</h2>
          <div className="space-y-3">
            {participants?.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-900/50 border border-indigo-800/50 flex items-center justify-center">
                  <span className="text-indigo-400 text-xs font-medium">
                    {((p as any).profiles?.full_name ?? "?")[0]?.toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{(p as any).profiles?.full_name ?? "Unknown"}</p>
                  <p className="text-zinc-500 text-xs capitalize">{p.role} · {p.total_checkins} check-ins</p>
                </div>
                {p.user_id === user.id && <span className="text-xs text-indigo-400 font-medium">You</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Check-in history */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Check-in History</h2>
            {program.status === "active" && (
              <Link href={\`/checkin?program=\${program.id}\`} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">
                Check In Now
              </Link>
            )}
          </div>
          {checkins && checkins.length > 0 ? (
            <div className="space-y-2">
              {checkins.map((c) => (
                <div key={c.id} className="flex items-center gap-3 bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3">
                  {c.status === "submitted" ? <CheckCircle className="w-4 h-4 text-green-400 shrink-0" /> :
                   c.status === "defaulted" ? <XCircle className="w-4 h-4 text-red-400 shrink-0" /> :
                   <Clock className="w-4 h-4 text-yellow-400 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{new Date(c.period_start).toLocaleDateString()} – {new Date(c.period_end).toLocaleDateString()}</p>
                    {c.proof_text && <p className="text-xs text-zinc-500 truncate">{c.proof_text}</p>}
                  </div>
                  <span className={\`text-xs px-2 py-0.5 rounded-full \${c.status === "submitted" ? "bg-green-900/50 text-green-400" : c.status === "defaulted" ? "bg-red-900/50 text-red-400" : "bg-yellow-900/50 text-yellow-400"}\`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No check-ins yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
`);

// ===== CHECK-IN PAGE =====
w('src/app/(dashboard)/checkin/page.tsx', `"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { CheckCircle, Loader2, Camera, FileText } from "lucide-react";
import Link from "next/link";

export default function CheckInPage() {
  const searchParams = useSearchParams();
  const programId = searchParams.get("program");
  const supabase = createClient();

  const [programs, setPrograms] = useState<any[]>([]);
  const [selectedProgram, setSelectedProgram] = useState(programId ?? "");
  const [proofText, setProofText] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPrograms, setLoadingPrograms] = useState(true);

  useEffect(() => {
    async function loadPrograms() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("programs")
        .select("*, program_participants!inner(user_id)")
        .eq("program_participants.user_id", user.id)
        .eq("status", "active");
      setPrograms(data ?? []);
      setLoadingPrograms(false);
    }
    loadPrograms();
  }, []);

  async function handleCheckin(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProgram) { toast.error("Please select a program"); return; }
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Not authenticated"); setLoading(false); return; }

    const now = new Date();
    const program = programs.find((p) => p.id === selectedProgram);
    if (!program) { toast.error("Program not found"); setLoading(false); return; }

    let periodStart = new Date(now);
    let periodEnd = new Date(now);
    if (program.checkin_frequency === "daily") {
      periodStart.setHours(0, 0, 0, 0);
      periodEnd.setHours(23, 59, 59, 999);
    } else if (program.checkin_frequency === "weekly") {
      const day = now.getDay();
      periodStart.setDate(now.getDate() - day);
      periodStart.setHours(0, 0, 0, 0);
      periodEnd.setDate(periodStart.getDate() + 6);
      periodEnd.setHours(23, 59, 59, 999);
    } else {
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    // Check if already checked in for this period
    const { data: existing } = await supabase
      .from("checkins")
      .select("id")
      .eq("program_id", selectedProgram)
      .eq("user_id", user.id)
      .gte("period_start", periodStart.toISOString())
      .lt("period_end", periodEnd.toISOString())
      .eq("status", "submitted")
      .single();

    if (existing) { toast.error("Already checked in for this period!"); setLoading(false); return; }

    const { error } = await supabase.from("checkins").insert({
      program_id: selectedProgram,
      user_id: user.id,
      period_start: periodStart.toISOString(),
      period_end: periodEnd.toISOString(),
      submitted_at: now.toISOString(),
      status: "submitted",
      proof_text: proofText || null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      // Update streak
      await supabase.rpc("update_checkin_streak" as any, {
        p_program_id: selectedProgram,
        p_user_id: user.id,
      }).maybeSingle();

      toast.success("Check-in submitted! Keep it up!");
      setProofText("");
    }
    setLoading(false);
  }

  if (loadingPrograms) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-64">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-lg">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Check In</h1>
        <p className="text-zinc-400 mt-1">Submit your proof of commitment.</p>
      </div>

      {programs.length === 0 ? (
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-12 text-center">
          <CheckCircle className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-white font-medium mb-2">No active programs</p>
          <p className="text-zinc-400 text-sm mb-6">Create or join a program to start checking in.</p>
          <Link href="/programs/new" className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-6 py-2.5 rounded-xl transition-colors">
            Create Program
          </Link>
        </div>
      ) : (
        <form onSubmit={handleCheckin} className="space-y-5">
          <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Select Program</label>
              <select value={selectedProgram} onChange={(e) => setSelectedProgram(e.target.value)} required
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
                <option value="">Choose a program...</option>
                {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                <div className="flex items-center gap-2"><FileText className="w-4 h-4" /> Proof / Note (optional)</div>
              </label>
              <textarea value={proofText} onChange={(e) => setProofText(e.target.value)} rows={3}
                placeholder="Describe what you did, add a note, or paste a link..."
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-base">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
            Submit Check-in
          </button>
        </form>
      )}
    </div>
  );
}
`);

// ===== WALLET PAGE =====
w('src/app/(dashboard)/wallet/page.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Wallet, ArrowUpRight, ArrowDownLeft, TrendingDown, Plus } from "lucide-react";
import WalletActions from "@/components/WalletActions";

export default async function WalletPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: transactions }] = await Promise.all([
    supabase.from("profiles").select("wallet_balance, stripe_customer_id").eq("id", user.id).single(),
    supabase.from("wallet_transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
  ]);

  const balance = profile?.wallet_balance ?? 0;
  const totalDeposited = transactions?.filter((t) => t.type === "deposit" && t.status === "completed").reduce((a, t) => a + t.amount, 0) ?? 0;
  const totalPenalties = transactions?.filter((t) => t.type === "penalty_debit" && t.status === "completed").reduce((a, t) => a + Math.abs(t.amount), 0) ?? 0;
  const totalEarned = transactions?.filter((t) => t.type === "penalty_credit" && t.status === "completed").reduce((a, t) => a + t.amount, 0) ?? 0;

  const typeIcon = (type: string) => {
    if (type === "deposit") return <ArrowDownLeft className="w-4 h-4 text-green-400" />;
    if (type === "withdrawal") return <ArrowUpRight className="w-4 h-4 text-red-400" />;
    if (type === "penalty_debit") return <TrendingDown className="w-4 h-4 text-red-400" />;
    if (type === "penalty_credit") return <ArrowDownLeft className="w-4 h-4 text-green-400" />;
    return <Wallet className="w-4 h-4 text-zinc-400" />;
  };

  const typeLabel = (type: string) => {
    if (type === "deposit") return "Deposit";
    if (type === "withdrawal") return "Withdrawal";
    if (type === "penalty_debit") return "Penalty Paid";
    if (type === "penalty_credit") return "Penalty Received";
    if (type === "subscription") return "Subscription";
    return type;
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Wallet</h1>
        <p className="text-zinc-400 mt-1">Manage your funds and view transaction history.</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-indigo-200 text-sm mb-1">Available Balance</p>
            <p className="text-4xl font-bold text-white">\${balance.toFixed(2)}</p>
          </div>
          <Wallet className="w-8 h-8 text-indigo-300" />
        </div>
        <WalletActions balance={balance} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Deposited", value: totalDeposited, color: "green" },
          { label: "Penalties Paid", value: totalPenalties, color: "red" },
          { label: "Penalties Earned", value: totalEarned, color: "indigo" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-xl p-4">
            <p className="text-zinc-400 text-xs mb-1">{label}</p>
            <p className={\`text-lg font-bold text-\${color}-400\`}>\${value.toFixed(2)}</p>
          </div>
        ))}
      </div>

      {/* Transactions */}
      <div className="bg-[#111118] border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-zinc-800">
          <h2 className="font-semibold text-white">Transaction History</h2>
        </div>
        {transactions && transactions.length > 0 ? (
          <div className="divide-y divide-zinc-800/50">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                  {typeIcon(t.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{typeLabel(t.type)}</p>
                  {t.description && <p className="text-zinc-500 text-xs truncate">{t.description}</p>}
                  <p className="text-zinc-600 text-xs">{new Date(t.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={\`font-semibold text-sm \${t.amount >= 0 ? "text-green-400" : "text-red-400"}\`}>
                    {t.amount >= 0 ? "+" : ""}\${t.amount.toFixed(2)}
                  </p>
                  <p className="text-zinc-600 text-xs">\${t.balance_after.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Wallet className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No transactions yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
`);

// ===== NOTIFICATIONS PAGE =====
w('src/app/(dashboard)/notifications/page.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Bell, CheckCircle } from "lucide-react";
import MarkAllReadButton from "@/components/MarkAllReadButton";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const typeColor = (type: string) => {
    if (type === "penalty_executed" || type === "missed_checkin") return "text-red-400 bg-red-900/30 border-red-800/50";
    if (type === "penalty_received") return "text-green-400 bg-green-900/30 border-green-800/50";
    if (type === "checkin_reminder") return "text-yellow-400 bg-yellow-900/30 border-yellow-800/50";
    if (type === "program_invite") return "text-indigo-400 bg-indigo-900/30 border-indigo-800/50";
    return "text-zinc-400 bg-zinc-800/30 border-zinc-700/50";
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-zinc-400 mt-1">{notifications?.filter((n) => !n.read).length ?? 0} unread</p>
        </div>
        <MarkAllReadButton userId={user.id} />
      </div>

      {notifications && notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className={\`bg-[#111118] border rounded-xl p-4 \${n.read ? "border-zinc-800/50 opacity-60" : "border-zinc-700"}\`}>
              <div className="flex items-start gap-3">
                <span className={\`text-xs px-2 py-0.5 rounded-full border font-medium mt-0.5 \${typeColor(n.type)}\`}>
                  {n.type.replace(/_/g, " ")}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{n.title}</p>
                  <p className="text-zinc-400 text-sm mt-0.5">{n.message}</p>
                  <p className="text-zinc-600 text-xs mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                {n.read && <CheckCircle className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-16 text-center">
          <Bell className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-white font-medium mb-1">All caught up</p>
          <p className="text-zinc-500 text-sm">No notifications yet.</p>
        </div>
      )}
    </div>
  );
}
`);

// ===== ADMIN PAGE =====
w('src/app/(dashboard)/admin/page.tsx', `import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Users, Target, Wallet, AlertTriangle, Shield } from "lucide-react";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/dashboard");

  const [
    { count: userCount },
    { count: programCount },
    { count: defaultCount },
    { data: disputes },
    { data: recentUsers },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("programs").select("*", { count: "exact", head: true }),
    supabase.from("defaults").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("disputes").select("*, profiles!disputes_raised_by_fkey(full_name, email), defaults(penalty_amount, program_id)").eq("status", "open").order("created_at", { ascending: false }).limit(10),
    supabase.from("profiles").select("id, full_name, email, wallet_balance, role, created_at").order("created_at", { ascending: false }).limit(20),
  ]);

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-red-900/50 border border-red-800/50 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-zinc-400 mt-0.5 text-sm">Platform overview and management.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Users", value: userCount ?? 0, icon: Users, color: "indigo" },
          { label: "Programs", value: programCount ?? 0, icon: Target, color: "violet" },
          { label: "Pending Defaults", value: defaultCount ?? 0, icon: AlertTriangle, color: "red" },
          { label: "Open Disputes", value: disputes?.length ?? 0, icon: AlertTriangle, color: "yellow" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-zinc-400 text-sm">{label}</span>
              <div className={\`w-8 h-8 rounded-lg bg-\${color}-900/50 flex items-center justify-center\`}>
                <Icon className={\`w-4 h-4 text-\${color}-400\`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Open Disputes */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Open Disputes</h2>
          {disputes && disputes.length > 0 ? (
            <div className="space-y-3">
              {disputes.map((d) => (
                <div key={d.id} className="bg-yellow-900/20 border border-yellow-800/30 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-white text-sm font-medium">{(d as any).profiles?.full_name ?? "Unknown"}</p>
                      <p className="text-zinc-400 text-xs mt-0.5 line-clamp-2">{d.reason}</p>
                      <p className="text-zinc-500 text-xs mt-1">{new Date(d.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className="text-yellow-400 text-xs font-medium bg-yellow-900/50 px-2 py-0.5 rounded-full border border-yellow-800/50">
                      \${(d as any).defaults?.penalty_amount ?? "?"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <AlertTriangle className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
              <p className="text-zinc-500 text-sm">No open disputes</p>
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Recent Users</h2>
          <div className="space-y-3">
            {recentUsers?.map((u) => (
              <div key={u.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-900/50 border border-indigo-800/50 flex items-center justify-center shrink-0">
                  <span className="text-indigo-400 text-xs font-medium">{(u.full_name ?? u.email ?? "?")[0]?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{u.full_name ?? "—"}</p>
                  <p className="text-zinc-500 text-xs truncate">{u.email}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-green-400 text-sm font-medium">\${(u.wallet_balance ?? 0).toFixed(2)}</p>
                  {u.role === "admin" && <span className="text-red-400 text-xs">admin</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
`);

// ===== API: CRON DEFAULTS =====
w('src/app/api/cron/process-defaults/route.ts', `import { createServiceClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== \`Bearer \${process.env.CRON_SECRET}\`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const now = new Date();

  // Find all active programs with pending check-ins that have passed their grace period
  const { data: activePrograms } = await supabase
    .from("programs")
    .select("*, program_participants(user_id)")
    .eq("status", "active");

  if (!activePrograms) return NextResponse.json({ processed: 0 });

  let processed = 0;

  for (const program of activePrograms) {
    const participants = (program.program_participants as any[]) ?? [];
    for (const participant of participants) {
      // Check if user has a submitted check-in for the current period
      let periodStart = new Date(now);
      let periodEnd = new Date(now);

      if (program.checkin_frequency === "daily") {
        periodStart.setHours(0, 0, 0, 0);
        periodEnd.setHours(23, 59, 59, 999);
      } else if (program.checkin_frequency === "weekly") {
        const day = now.getDay();
        periodStart.setDate(now.getDate() - day);
        periodStart.setHours(0, 0, 0, 0);
        periodEnd.setDate(periodStart.getDate() + 6);
        periodEnd.setHours(23, 59, 59, 999);
      } else {
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      }

      const gracePeriodEnd = new Date(periodEnd.getTime() + program.grace_period_minutes * 60 * 1000);

      if (now < gracePeriodEnd) continue; // Still within grace period

      const { data: checkin } = await supabase
        .from("checkins")
        .select("id, status")
        .eq("program_id", program.id)
        .eq("user_id", participant.user_id)
        .gte("period_start", periodStart.toISOString())
        .single();

      if (checkin?.status === "submitted") continue; // Already checked in

      // Check for existing default record for this period
      const { data: existingDefault } = await supabase
        .from("defaults")
        .select("id")
        .eq("program_id", program.id)
        .eq("user_id", participant.user_id)
        .gte("created_at", periodStart.toISOString())
        .single();

      if (existingDefault) continue; // Already defaulted

      // Create checkin record as defaulted if not exists
      let checkinId = checkin?.id;
      if (!checkin) {
        const { data: newCheckin } = await supabase.from("checkins").insert({
          program_id: program.id,
          user_id: participant.user_id,
          period_start: periodStart.toISOString(),
          period_end: periodEnd.toISOString(),
          submitted_at: null,
          status: "defaulted",
        }).select("id").single();
        checkinId = newCheckin?.id;
      } else {
        await supabase.from("checkins").update({ status: "defaulted" }).eq("id", checkin.id);
      }

      if (!checkinId) continue;

      // Create default record
      const { data: defaultRecord } = await supabase.from("defaults").insert({
        checkin_id: checkinId,
        program_id: program.id,
        user_id: participant.user_id,
        penalty_amount: program.penalty_amount,
        status: "pending",
      }).select("id").single();

      if (!defaultRecord) continue;

      // Execute penalty: debit user's wallet
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("wallet_balance")
        .eq("id", participant.user_id)
        .single();

      const currentBalance = userProfile?.wallet_balance ?? 0;
      const newBalance = Math.max(0, currentBalance - program.penalty_amount);

      await supabase.from("profiles").update({ wallet_balance: newBalance }).eq("id", participant.user_id);
      await supabase.from("wallet_transactions").insert({
        user_id: participant.user_id,
        type: "penalty_debit",
        amount: -program.penalty_amount,
        balance_before: currentBalance,
        balance_after: newBalance,
        description: \`Penalty for missing check-in in "\${program.name}"\`,
        reference_id: defaultRecord.id,
        reference_type: "default",
        status: "completed",
      });

      await supabase.from("defaults").update({ status: "executed", executed_at: now.toISOString() }).eq("id", defaultRecord.id);

      // Notify user
      await supabase.from("notifications").insert({
        user_id: participant.user_id,
        type: "penalty_executed",
        title: "Penalty Executed",
        message: \`\$\${program.penalty_amount} was deducted from your wallet for missing a check-in in "\${program.name}".\`,
        data: { program_id: program.id, default_id: defaultRecord.id },
      });

      processed++;
    }
  }

  return NextResponse.json({ processed });
}
`);

// ===== API: WALLET DEPOSIT =====
w('src/app/api/wallet/deposit/route.ts', `import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { amount } = await req.json();
  if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

  const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", user.id).single();
  const currentBalance = profile?.wallet_balance ?? 0;
  const newBalance = currentBalance + Number(amount);

  await supabase.from("profiles").update({ wallet_balance: newBalance }).eq("id", user.id);
  await supabase.from("wallet_transactions").insert({
    user_id: user.id,
    type: "deposit",
    amount: Number(amount),
    balance_before: currentBalance,
    balance_after: newBalance,
    description: "Manual deposit",
    status: "completed",
  });

  return NextResponse.json({ balance: newBalance });
}
`);

// ===== API: JOIN PROGRAM =====
w('src/app/api/programs/join/route.ts', `import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { invite_code } = await req.json();
  if (!invite_code) return NextResponse.json({ error: "Invite code required" }, { status: 400 });

  const { data: program } = await supabase
    .from("programs")
    .select("id, name, max_participants, status")
    .eq("invite_code", invite_code.toUpperCase())
    .single();

  if (!program) return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
  if (program.status !== "active" && program.status !== "pending") {
    return NextResponse.json({ error: "Program is not accepting members" }, { status: 400 });
  }

  const { count } = await supabase
    .from("program_participants")
    .select("*", { count: "exact", head: true })
    .eq("program_id", program.id)
    .eq("status", "active");

  if ((count ?? 0) >= program.max_participants) {
    return NextResponse.json({ error: "Program is full" }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from("program_participants")
    .select("id")
    .eq("program_id", program.id)
    .eq("user_id", user.id)
    .single();

  if (existing) return NextResponse.json({ error: "Already in this program" }, { status: 400 });

  await supabase.from("program_participants").insert({
    program_id: program.id,
    user_id: user.id,
    role: "participant",
    status: "active",
  });

  return NextResponse.json({ program_id: program.id, program_name: program.name });
}
`);

// ===== API: ACTIVATE PROGRAM =====
w('src/app/api/programs/[id]/activate/route.ts', `import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: program } = await supabase.from("programs").select("creator_id, status").eq("id", id).single();
  if (!program) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (program.creator_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (program.status !== "pending") return NextResponse.json({ error: "Program already started" }, { status: 400 });

  await supabase.from("programs").update({ status: "active" }).eq("id", id);

  // Notify participants
  const { data: participants } = await supabase.from("program_participants").select("user_id").eq("program_id", id);
  if (participants) {
    const { data: prog } = await supabase.from("programs").select("name").eq("id", id).single();
    await supabase.from("notifications").insert(
      participants.map((p) => ({
        user_id: p.user_id,
        type: "program_started" as const,
        title: "Program Started",
        message: \`The program "\${prog?.name}" has started! Time to commit.\`,
        data: { program_id: id },
      }))
    );
  }

  return NextResponse.json({ status: "active" });
}
`);

console.log('All files written successfully');
