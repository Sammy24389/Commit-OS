"use client";

import { useState, useEffect } from "react";
import { X, Zap, Users, Target, AlertTriangle, TrendingUp, RefreshCw, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface AdminStats {
  userCount: number;
  programCount: number;
  pendingDefaults: number;
  openDisputes: number;
  totalPenalties: number;
}

interface DisputeRow {
  id: string;
  reason: string;
  created_at: string;
  status: string;
  profiles: { full_name: string | null; email: string | null } | null;
  defaults: { penalty_amount: number } | null;
}

interface UserRow {
  id: string;
  full_name: string | null;
  email: string | null;
  wallet_balance: number | null;
  role: string | null;
  created_at: string;
}

export default function AdminPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [tab, setTab] = useState<"overview" | "disputes" | "users">("overview");

  async function fetchData() {
    setLoading(true);
    try {
      const [
        { count: userCount },
        { count: programCount },
        { count: pendingDefaults },
        { data: disputeData },
        { data: userData },
        { data: txData },
      ] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("programs").select("*", { count: "exact", head: true }),
        supabase.from("defaults").select("*", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("disputes").select("*, profiles!disputes_raised_by_fkey(full_name, email), defaults(penalty_amount)").eq("status", "open").order("created_at", { ascending: false }).limit(10),
        supabase.from("profiles").select("id, full_name, email, wallet_balance, role, created_at").order("created_at", { ascending: false }).limit(20),
        supabase.from("wallet_transactions").select("amount").eq("type", "penalty_debit").eq("status", "completed"),
      ]);

      setStats({
        userCount: userCount ?? 0,
        programCount: programCount ?? 0,
        pendingDefaults: pendingDefaults ?? 0,
        openDisputes: disputeData?.length ?? 0,
        totalPenalties: txData?.reduce((a, t) => a + Math.abs(t.amount), 0) ?? 0,
      });
      setDisputes((disputeData ?? []) as unknown as DisputeRow[]);
      setUsers((userData ?? []) as UserRow[]);
    } catch {
      toast.error("Failed to load admin data");
    }
    setLoading(false);
  }

  useEffect(() => {
    if (isOpen) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  async function resolveDispute(id: string) {
    const { error } = await supabase.from("disputes").update({ status: "resolved" }).eq("id", id);
    if (error) { toast.error("Failed to resolve"); return; }
    toast.success("Dispute resolved");
    setDisputes((prev) => prev.filter((d) => d.id !== id));
    if (stats) setStats({ ...stats, openDisputes: stats.openDisputes - 1 });
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[460px] bg-[#0d0d15] border-l border-zinc-800 flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-400" fill="currentColor" />
              </div>
              <div>
                <h2 className="text-white font-bold text-base">Admin Panel</h2>
                <p className="text-zinc-500 text-xs">Platform management</p>
              </div>
            </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800">
          {(["overview", "disputes", "users"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider capitalize transition-colors ${
                tab === t
                  ? "text-amber-400 border-b-2 border-amber-400"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {loading && !stats ? (
            <div className="flex items-center justify-center h-40">
              <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
            </div>
          ) : (
            <>
              {tab === "overview" && stats && (
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Total Users", value: stats.userCount, icon: Users, color: "amber" },
                      { label: "Programs", value: stats.programCount, icon: Target, color: "sky" },
                      { label: "Pending Defaults", value: stats.pendingDefaults, icon: AlertTriangle, color: "red" },
                      { label: "Open Disputes", value: stats.openDisputes, icon: AlertTriangle, color: "yellow" },
                    ].map(({ label, value, icon: Icon, color }) => (
                      <div key={label} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${
                          color === "amber" ? "bg-amber-500/15" :
                          color === "sky" ? "bg-sky-500/15" :
                          color === "red" ? "bg-red-500/15" :
                          "bg-yellow-500/15"
                        }`}>
                          <Icon className={`w-4 h-4 ${
                            color === "amber" ? "text-amber-400" :
                            color === "sky" ? "text-sky-400" :
                            color === "red" ? "text-red-400" :
                            "text-yellow-400"
                          }`} />
                        </div>
                        <p className="text-2xl font-bold text-white">{value}</p>
                        <p className="text-zinc-500 text-xs mt-0.5">{label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5">
                    <div className="flex items-center gap-3 mb-1">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                      <span className="text-white font-semibold">Total Penalties Enforced</span>
                    </div>
                    <p className="text-3xl font-extrabold text-green-400">${stats.totalPenalties.toFixed(2)}</p>
                    <p className="text-zinc-500 text-xs mt-1">Across all completed defaults</p>
                  </div>
                  <div className="bg-amber-950/30 border border-amber-800/30 rounded-xl p-4">
                    <p className="text-amber-400 text-xs font-semibold mb-1">Quick Actions</p>
                    <button
                      onClick={() => setTab("disputes")}
                      className="w-full flex items-center justify-between py-2 text-sm text-zinc-300 hover:text-white transition-colors"
                    >
                      <span>Review open disputes ({stats.openDisputes})</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setTab("users")}
                        className="w-full flex items-center justify-between py-2 text-sm text-zinc-300 hover:text-white transition-colors border-t border-zinc-800/50"
                      >
                        <span>Manage users ({stats.userCount})</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <a
                        href="/admin"
                        className="w-full flex items-center justify-between py-2 text-sm text-amber-400 hover:text-amber-300 transition-colors border-t border-zinc-800/50"
                      >
                        <span>Open full admin panel</span>
                        <ChevronRight className="w-4 h-4" />
                      </a>
                  </div>
                </div>
              )}

              {tab === "disputes" && (
                <div className="p-5">
                  <p className="text-zinc-500 text-xs mb-4">{disputes.length} open dispute{disputes.length !== 1 ? "s" : ""}</p>
                  {disputes.length === 0 ? (
                    <div className="text-center py-12">
                      <AlertTriangle className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                      <p className="text-zinc-500 text-sm">No open disputes</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {disputes.map((d) => (
                        <div key={d.id} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <p className="text-white text-sm font-medium">{d.profiles?.full_name ?? d.profiles?.email ?? "Unknown"}</p>
                              <p className="text-zinc-500 text-xs">{new Date(d.created_at).toLocaleDateString()}</p>
                            </div>
                            <span className="text-red-400 text-sm font-bold shrink-0">${d.defaults?.penalty_amount ?? "?"}</span>
                          </div>
                          <p className="text-zinc-400 text-xs leading-relaxed mb-3 line-clamp-3">{d.reason}</p>
                          <button
                            onClick={() => resolveDispute(d.id)}
                            className="text-xs font-semibold text-amber-400 hover:text-amber-300 bg-amber-900/20 hover:bg-amber-900/30 border border-amber-800/40 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Mark Resolved
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "users" && (
                <div className="p-5">
                  <p className="text-zinc-500 text-xs mb-4">Most recent {users.length} users</p>
                  <div className="space-y-2">
                    {users.map((u) => (
                      <div key={u.id} className="bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                          <span className="text-amber-400 text-xs font-bold">
                            {((u.full_name ?? u.email ?? "?")[0] ?? "?").toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{u.full_name ?? "—"}</p>
                          <p className="text-zinc-500 text-xs truncate">{u.email}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-green-400 text-sm font-semibold">${(u.wallet_balance ?? 0).toFixed(2)}</p>
                          {u.role === "admin" && (
                            <span className="text-amber-400 text-xs font-medium">admin</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
