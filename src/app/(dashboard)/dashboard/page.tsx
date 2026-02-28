import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Target, Wallet, Bell, TrendingUp, Plus, ArrowRight, CheckCircle, XCircle, Clock, ShieldCheck } from "lucide-react";
import ActivityFeed from "@/components/ActivityFeed";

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

  const walletBalance = profile?.wallet_balance ?? 0;

    const stats = [
      { label: "Active Programs", value: programs?.length ?? 0, icon: Target, accent: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
      { label: "Trust Score", value: `${Number(profile?.trust_score ?? 100).toFixed(1)}%`, icon: ShieldCheck, accent: "text-sky-400", bg: "bg-sky-500/10 border-sky-500/20" },
      { label: "Wallet Balance", value: `$${walletBalance.toFixed(2)}`, icon: Wallet, accent: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
      { label: "Check-ins", value: recentCheckins?.filter(c => c.status === "submitted").length ?? 0, icon: TrendingUp, accent: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
    ];


  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
          {profile?.full_name?.split(" ")[0] ?? "there"} 👋
        </h1>
        <p className="text-zinc-400 mt-1">Here&apos;s your accountability overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, accent, bg }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-zinc-400 text-xs font-medium">{label}</span>
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${bg}`}>
                <Icon className={`w-4 h-4 ${accent}`} />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Programs */}
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Active Programs</h2>
            <Link href="/programs/new" className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" /> New
            </Link>
          </div>
          {programs && programs.length > 0 ? (
            <div className="space-y-2.5">
              {programs.map((p) => (
                  <Link key={p.id} href={`/programs/${p.id}`} className="block bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/50 rounded-xl p-4 transition-colors group">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-white text-sm">{p.name}</p>
                              {p.program_participants?.[0]?.is_locked && (
                                <span className="flex items-center gap-1 bg-amber-500/10 text-amber-500 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-amber-500/20 uppercase tracking-wider">
                                  Locked
                                </span>
                              )}
                            </div>

                          <p className="text-zinc-500 text-xs mt-0.5 capitalize">{p.checkin_frequency} · {p.status}</p>
                        </div>

                    <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-amber-400 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No active programs</p>
              <Link href="/programs/new" className="mt-3 inline-block text-amber-400 hover:text-amber-300 text-sm font-medium">
                Create your first program →
              </Link>
            </div>
          )}
        </div>

          {/* Recent check-ins */}
          <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white">Recent Check-ins</h2>
              <Link href="/checkin" className="text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors">
                Check in →
              </Link>
            </div>
            {recentCheckins && recentCheckins.length > 0 ? (
              <div className="space-y-2.5">
                {recentCheckins.slice(0, 5).map((c) => (
                  <div key={c.id} className="flex items-center justify-between bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      {c.status === "submitted" ? (
                        <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                      ) : c.status === "defaulted" ? (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-white">{(c as any).programs?.name ?? "Program"}</p>
                        <p className="text-xs text-zinc-500">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      c.status === "submitted" ? "bg-green-900/40 text-green-400 border border-green-800/40" :
                      c.status === "defaulted" ? "bg-red-900/40 text-red-400 border border-red-800/40" :
                      "bg-amber-900/40 text-amber-400 border border-amber-800/40"
                    }`}>
                      {c.status}
                    </span>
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

        {/* Global Activity Feed */}
        <div className="mt-8 bg-[#111118] border border-zinc-800 rounded-3xl p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Global Activity</h2>
              <p className="text-zinc-500 text-sm">See what others are achieving.</p>
            </div>
          </div>
          <ActivityFeed />
        </div>
      </div>

  );
}
