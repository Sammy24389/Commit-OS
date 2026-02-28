"use client";

import { useState, useTransition } from "react";
import {
  Zap, Users, Target, AlertTriangle, Ban, CheckCircle,
  XCircle, DollarSign, UserX, UserCheck, Settings, Type,
  CreditCard, LayoutDashboard, Globe, Plus, Trash2, Save,
  RefreshCw, ChevronDown, ChevronUp,
} from "lucide-react";
import {
  resolveDispute, dismissDefault, enforceDefault,
  suspendUser, restoreUser, makeAdmin, removeAdmin, closeProgram, adjustWallet,
  saveSystemSettings, savePricingPlans, saveHeroSlides, saveFooter,
  createNewUser,
} from "./actions";

// ── Types ──────────────────────────────────────────────────────
export interface SysSettings {
  single_penalty_per_day: number;
  google_pay_enabled: boolean;
  google_pay_merchant_id: string;
  apple_pay_enabled: boolean;
  apple_pay_merchant_id: string;
  google_pay_fee_percent: number;
  platform_fee_percent: number;
  max_wallet_balance: number;
  default_grace_period_minutes: number;
  require_email_verification: boolean;
  maintenance_mode: boolean;
  site_name: string;
  site_tagline: string;
}
export interface PricingPlan {
  id: string; name: string; price: number;
  description: string; features: string[]; cta: string; highlight: boolean;
}
export interface HeroSlide {
  id: number; badge: string; headline: string; headlineAccent: string;
  sub: string; cta: string; ctaHref: string; secondary: string; secondaryHref: string;
}
export interface FooterSettings {
  tagline: string; copyright: string; badge: string;
  twitter_url: string; github_url: string; email_url: string;
}
export interface AdminClientProps {
  tab: string;
  userCount: number; programCount: number; defaultCount: number; disputeCount: number;
  users: any[]; programs: any[]; defaults: any[]; disputes: any[];
  sysSettings: SysSettings;
  pricingPlans: PricingPlan[];
  heroSlides: HeroSlide[];
  footerSettings: FooterSettings;
}

const TABS = [
  { key: "overview",  label: "Overview",  icon: LayoutDashboard },
  { key: "users",     label: "Users",     icon: Users },
  { key: "programs",  label: "Programs",  icon: Target },
  { key: "defaults",  label: "Defaults",  icon: AlertTriangle },
  { key: "disputes",  label: "Disputes",  icon: Ban },
  { key: "pricing",   label: "Pricing",   icon: CreditCard },
  { key: "content",   label: "Content",   icon: Type },
  { key: "settings",  label: "Settings",  icon: Settings },
];

const inp = "w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors";
const lbl = "block text-xs text-zinc-400 mb-1 font-medium";
const saveBtn = "flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50";

// ── Main Client Component ──────────────────────────────────────
export default function AdminClient(props: AdminClientProps) {
  const { tab: initialTab, userCount, programCount, defaultCount, disputeCount,
    users, programs, defaults, disputes } = props;

  const [activeTab, setActiveTab] = useState(initialTab);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  function showToast(msg: string, ok = true) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  }

  function goTab(key: string) {
    setActiveTab(key);
    if (typeof window !== "undefined") {
      window.history.pushState({}, "", `/admin?tab=${key}`);
    }
  }

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-xl border transition-all
          ${toast.ok ? "bg-green-950 border-green-700 text-green-300" : "bg-red-950 border-red-700 text-red-300"}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5 text-amber-400" fill="currentColor" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Control Panel</h1>
          <p className="text-zinc-400 text-sm">Full system management — users, programs, content, pricing & settings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Users",      value: userCount,    color: "amber",  icon: Users,          tabKey: "users" },
          { label: "Programs",         value: programCount, color: "sky",    icon: Target,         tabKey: "programs" },
          { label: "Pending Defaults", value: defaultCount, color: "red",    icon: AlertTriangle,  tabKey: "defaults" },
          { label: "Open Disputes",    value: disputeCount, color: "yellow", icon: Ban,            tabKey: "disputes" },
        ].map(({ label, value, color, icon: Icon, tabKey }) => (
          <button key={label} onClick={() => goTab(tabKey)}
            className={`bg-[#111118] border border-zinc-800 hover:border-zinc-600 rounded-2xl p-4 text-left transition-all ${activeTab === tabKey ? "ring-1 ring-amber-500/40" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-400 text-xs">{label}</span>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                color === "amber" ? "bg-amber-500/15" : color === "sky" ? "bg-sky-500/15" : color === "red" ? "bg-red-500/15" : "bg-yellow-500/15"}`}>
                <Icon className={`w-3.5 h-3.5 ${color === "amber" ? "text-amber-400" : color === "sky" ? "text-sky-400" : color === "red" ? "text-red-400" : "text-yellow-400"}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-zinc-800 mb-6">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => goTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === t.key ? "border-amber-400 text-amber-400" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "overview" && <OverviewTab props={props} goTab={goTab} />}
      {activeTab === "users" && <UsersTab users={users} showToast={showToast} />}
      {activeTab === "programs" && <ProgramsTab programs={programs} showToast={showToast} />}
      {activeTab === "defaults" && <DefaultsTab defaults={defaults} showToast={showToast} />}
      {activeTab === "disputes" && <DisputesTab disputes={disputes} showToast={showToast} />}
      {activeTab === "pricing" && <PricingTab initialPlans={props.pricingPlans} showToast={showToast} />}
      {activeTab === "content" && <ContentTab initialSlides={props.heroSlides} initialFooter={props.footerSettings} showToast={showToast} />}
      {activeTab === "settings" && <SettingsTab initialSettings={props.sysSettings} showToast={showToast} />}
    </div>
  );
}

// ── OverviewTab ───────────────────────────────────────────────────
function OverviewTab({ props, goTab }: { props: AdminClientProps; goTab: (k: string) => void }) {
  const { sysSettings: s, pricingPlans, heroSlides } = props;
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {[
        { label: "System Penalty (Single)",  value: `$${s.single_penalty_per_day ?? 1}/day`, color: "amber" },
        { label: "Google Pay",               value: s.google_pay_enabled ? "Enabled" : "Disabled", color: s.google_pay_enabled ? "green" : "red" },
        { label: "Apple Pay",                value: s.apple_pay_enabled ? "Enabled" : "Disabled", color: s.apple_pay_enabled ? "green" : "red" },
        { label: "Platform Fee",             value: `${s.platform_fee_percent ?? 0}%`, color: "zinc" },
        { label: "Maintenance Mode",         value: s.maintenance_mode ? "ON" : "OFF", color: s.maintenance_mode ? "red" : "green" },
        { label: "Pricing Plans",            value: `${pricingPlans.length} configured`, color: "sky" },
        { label: "Hero Slides",              value: `${heroSlides.length} slides`, color: "sky" },
      ].map(({ label, value, color }) => (
        <div key={label} className="bg-[#111118] border border-zinc-800 rounded-2xl p-5">
          <p className="text-zinc-400 text-xs mb-1">{label}</p>
          <p className={`text-lg font-bold ${color === "green" ? "text-green-400" : color === "red" ? "text-red-400" : color === "sky" ? "text-sky-400" : color === "amber" ? "text-amber-400" : "text-zinc-300"}`}>{value}</p>
        </div>
      ))}
      <div className="md:col-span-2 bg-[#111118] border border-zinc-800 rounded-2xl p-5">
        <p className="text-zinc-400 text-xs mb-3 font-medium uppercase tracking-wider">Quick Navigation</p>
        <div className="flex flex-wrap gap-2">
          {TABS.filter(t => t.key !== "overview").map(t => (
            <button key={t.key} onClick={() => goTab(t.key)}
              className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white text-xs px-3 py-1.5 rounded-lg transition-colors">
              <t.icon className="w-3 h-3" /> {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── UsersTab ──────────────────────────────────────────────────────
function UsersTab({ users, showToast }: { users: any[]; showToast: (m: string, ok?: boolean) => void }) {
  const [pending, startTransition] = useTransition();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-semibold">System Users ({users.length})</h2>
        <button onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
          <Plus className="w-3.5 h-3.5" />
          {showCreate ? "Cancel" : "Create New User"}
        </button>
      </div>

      {showCreate && (
        <CreateUserForm onSuccess={() => { setShowCreate(false); }} showToast={showToast} />
      )}

      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4 flex items-center gap-3 flex-wrap">
            <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <span className="text-amber-400 text-sm font-bold">{((u.full_name ?? u.email ?? "?")[0] ?? "?").toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{u.full_name ?? "—"}</p>
              <p className="text-zinc-500 text-xs truncate">{u.email}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <p className="text-green-400 text-sm font-semibold">${(u.wallet_balance ?? 0).toFixed(2)}</p>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                u.role === "admin" ? "bg-amber-900/40 text-amber-400 border-amber-800/50" :
                u.role === "suspended" ? "bg-red-900/40 text-red-400 border-red-800/50" : "bg-zinc-800 text-zinc-400 border-zinc-700"}`}>
                {u.role ?? "user"}
              </span>

              {/* Admin Management */}
              {u.role === "admin" ? (
                <button disabled={pending} onClick={() => startTransition(async () => {
                  if (!confirm("Remove admin privileges from this user?")) return;
                  const fd = new FormData(); fd.append("id", u.id);
                  const r = await removeAdmin(fd); showToast(r.error ?? "Admin removed", !r.error);
                })} className="flex items-center gap-1 text-xs bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 px-2.5 py-1.5 rounded-lg transition-colors">
                  Demote
                </button>
              ) : (
                <button disabled={pending} onClick={() => startTransition(async () => {
                  if (!confirm("Make this user an admin? They will have full system control.")) return;
                  const fd = new FormData(); fd.append("id", u.id);
                  const r = await makeAdmin(fd); showToast(r.error ?? "Admin created", !r.error);
                })} className="flex items-center gap-1 text-xs bg-amber-900/30 hover:bg-amber-900/50 border border-amber-800/50 text-amber-400 px-2.5 py-1.5 rounded-lg transition-colors">
                  Promote to Admin
                </button>
              )}

              {u.role !== "admin" && (
                <AdjustWalletForm userId={u.id} showToast={showToast} />
              )}
              {u.role !== "admin" && (u.role === "suspended" ? (
                <button disabled={pending} onClick={() => startTransition(async () => {
                  const fd = new FormData(); fd.append("id", u.id);
                  const r = await restoreUser(fd); showToast(r.error ?? "User restored", !r.error);
                })} className="flex items-center gap-1 text-xs bg-green-900/30 hover:bg-green-900/50 border border-green-800/50 text-green-400 px-2.5 py-1.5 rounded-lg transition-colors">
                  <UserCheck className="w-3.5 h-3.5" /> Restore
                </button>
              ) : (
                <button disabled={pending} onClick={() => startTransition(async () => {
                  const fd = new FormData(); fd.append("id", u.id);
                  const r = await suspendUser(fd); showToast(r.error ?? "User suspended", !r.error);
                })} className="flex items-center gap-1 text-xs bg-red-900/30 hover:bg-red-900/50 border border-red-800/50 text-red-400 px-2.5 py-1.5 rounded-lg transition-colors">
                  <UserX className="w-3.5 h-3.5" /> Suspend
                </button>
              ))}
            </div>
          </div>
        ))}
        {users.length === 0 && <Empty icon={Users} text="No users yet" />}
      </div>
    </div>
  );
}

// ── CreateUserForm ────────────────────────────────────────────────
function CreateUserForm({ onSuccess, showToast }: { onSuccess: () => void; showToast: (m: string, ok?: boolean) => void }) {
  const [pending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("user");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const fd = new FormData();
      fd.append("email", email);
      fd.append("password", password);
      fd.append("fullName", fullName);
      fd.append("role", role);
      const r = await createNewUser(fd);
      if (r.error) {
        showToast(r.error, false);
      } else {
        showToast("User created successfully!");
        onSuccess();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#111118] border border-zinc-800 rounded-2xl p-5 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={lbl}>Email Address</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inp} placeholder="user@example.com" />
        </div>
        <div>
          <label className={lbl}>Full Name</label>
          <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} required className={inp} placeholder="John Doe" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={lbl}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className={inp} placeholder="••••••••" />
        </div>
        <div>
          <label className={lbl}>Initial Role</label>
          <select value={role} onChange={e => setRole(e.target.value)} className={inp}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
      <button type="submit" disabled={pending} className={saveBtn}>
        {pending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
        {pending ? "Creating..." : "Create User Account"}
      </button>
    </form>
  );
}

// ── AdjustWalletForm ─────────────────────────────────────────────
function AdjustWalletForm({ userId, showToast }: { userId: string; showToast: (m: string, ok?: boolean) => void }) {
  const [amount, setAmount] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-1">
      <input type="number" value={amount} onChange={e => setAmount(e.target.value)} step="0.01" placeholder="±$"
        className="w-16 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-500" />
      <button disabled={pending || !amount} onClick={() => startTransition(async () => {
        const fd = new FormData(); fd.append("userId", userId); fd.append("amount", amount); fd.append("note", "Admin adjustment");
        const r = await adjustWallet(fd); showToast(r.error ?? "Wallet adjusted", !r.error); setAmount("");
      })} title="Adjust wallet"
        className="text-xs bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-2 py-1 rounded-lg transition-colors disabled:opacity-40">
        <DollarSign className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// ── ProgramsTab ──────────────────────────────────────────────────
function ProgramsTab({ programs, showToast }: { programs: any[]; showToast: (m: string, ok?: boolean) => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="space-y-3">
      {programs.map((p) => {
        const creator = p.profiles;
        return (
          <div key={p.id} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4 text-sky-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-white text-sm font-semibold">{p.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                  p.status === "active" ? "bg-green-900/30 text-green-400 border-green-800/50" :
                  p.status === "completed" ? "bg-zinc-800 text-zinc-500 border-zinc-700" : "bg-amber-900/30 text-amber-400 border-amber-800/50"}`}>
                  {p.status}
                </span>
                <span className="text-zinc-600 text-xs capitalize">{p.program_type}</span>
              </div>
              <p className="text-zinc-500 text-xs mt-0.5">
                by {creator?.full_name ?? creator?.email ?? "—"} · Penalty: <span className="text-zinc-400">${p.penalty_amount}</span> · Pool: <span className="text-green-400">${(p.pool_balance ?? 0).toFixed(2)}</span>
              </p>
            </div>
            {p.status === "active" && (
              <button disabled={pending} onClick={() => startTransition(async () => {
                const fd = new FormData(); fd.append("id", p.id);
                const r = await closeProgram(fd); showToast(r.error ?? "Program closed", !r.error);
              })} className="flex items-center gap-1 text-xs bg-zinc-800 hover:bg-red-900/30 border border-zinc-700 hover:border-red-800/50 text-zinc-400 hover:text-red-400 px-3 py-1.5 rounded-lg transition-colors shrink-0">
                <XCircle className="w-3.5 h-3.5" /> Close
              </button>
            )}
          </div>
        );
      })}
      {programs.length === 0 && <Empty icon={Target} text="No programs yet" />}
    </div>
  );
}

// ── DefaultsTab ──────────────────────────────────────────────────
function DefaultsTab({ defaults, showToast }: { defaults: any[]; showToast: (m: string, ok?: boolean) => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="space-y-3">
      {defaults.map((d) => {
        const u = d.profiles; const prog = d.programs;
        return (
          <div key={d.id} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>
              <div className="flex-1">
                <p className="text-white text-sm font-semibold">{u?.full_name ?? u?.email ?? "Unknown"}</p>
                <p className="text-zinc-500 text-xs">{prog?.name ?? "Unknown program"} · {new Date(d.created_at).toLocaleDateString()}</p>
              </div>
              <p className="text-red-400 text-lg font-bold shrink-0">${d.penalty_amount}</p>
            </div>
            <div className="flex gap-2 mt-3">
              <button disabled={pending} onClick={() => startTransition(async () => {
                const fd = new FormData(); fd.append("id", d.id);
                const r = await enforceDefault(fd); showToast(r.error ?? "Default enforced", !r.error);
              })} className="flex items-center gap-1.5 text-xs bg-red-900/30 hover:bg-red-900/50 border border-red-800/50 text-red-400 px-3 py-1.5 rounded-lg transition-colors font-medium">
                <CheckCircle className="w-3.5 h-3.5" /> Enforce & Deduct
              </button>
              <button disabled={pending} onClick={() => startTransition(async () => {
                const fd = new FormData(); fd.append("id", d.id);
                const r = await dismissDefault(fd); showToast(r.error ?? "Default dismissed", !r.error);
              })} className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 px-3 py-1.5 rounded-lg transition-colors font-medium">
                <XCircle className="w-3.5 h-3.5" /> Dismiss
              </button>
            </div>
          </div>
        );
      })}
      {defaults.length === 0 && <Empty icon={AlertTriangle} text="No pending defaults" />}
    </div>
  );
}

// ── DisputesTab ──────────────────────────────────────────────────
function DisputesTab({ disputes, showToast }: { disputes: any[]; showToast: (m: string, ok?: boolean) => void }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  return (
    <div className="space-y-3">
      {disputes.map((d) => {
        const raisedBy = d.profiles; const def = d.defaults;
        return (
          <div key={d.id} className="bg-[#111118] border border-zinc-800 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center shrink-0">
                <Ban className="w-4 h-4 text-yellow-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-white text-sm font-semibold">{raisedBy?.full_name ?? raisedBy?.email ?? "Unknown"}</p>
                  {def?.penalty_amount && <span className="text-red-400 text-sm font-bold">${def.penalty_amount}</span>}
                </div>
                <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{d.reason}</p>
                <p className="text-zinc-600 text-xs mt-1">{new Date(d.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <input type="text" placeholder="Admin notes (optional)" value={notes[d.id] ?? ""}
                onChange={e => setNotes(n => ({ ...n, [d.id]: e.target.value }))}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500" />
              <button disabled={pending} onClick={() => startTransition(async () => {
                const fd = new FormData(); fd.append("id", d.id); fd.append("notes", notes[d.id] ?? "");
                const r = await resolveDispute(fd); showToast(r.error ?? "Dispute resolved", !r.error);
              })} className="flex items-center gap-1.5 text-xs bg-amber-900/30 hover:bg-amber-900/50 border border-amber-800/50 text-amber-400 px-3 py-1.5 rounded-lg transition-colors font-medium shrink-0">
                <RefreshCw className="w-3.5 h-3.5" /> Resolve
              </button>
            </div>
          </div>
        );
      })}
      {disputes.length === 0 && <Empty icon={Ban} text="No open disputes" />}
    </div>
  );
}

// ── PricingTab ───────────────────────────────────────────────────
function PricingTab({ initialPlans, showToast }: { initialPlans: PricingPlan[]; showToast: (m: string, ok?: boolean) => void }) {
  const [plans, setPlans] = useState<PricingPlan[]>(initialPlans);
  const [pending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState<string | null>(plans[0]?.id ?? null);

  function updatePlan(idx: number, field: keyof PricingPlan, value: any) {
    setPlans(ps => ps.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  }

  function addPlan() {
    const newPlan: PricingPlan = {
      id: `plan_${Date.now()}`, name: "New Plan", price: 0,
      description: "Plan description", features: ["Feature 1"], cta: "Get Started", highlight: false,
    };
    setPlans(ps => [...ps, newPlan]);
    setExpanded(newPlan.id);
  }

  function removePlan(idx: number) {
    setPlans(ps => ps.filter((_, i) => i !== idx));
  }

  function save() {
    startTransition(async () => {
      const fd = new FormData(); fd.append("plans", JSON.stringify(plans));
      const r = await savePricingPlans(fd); showToast(r.error ?? "Pricing saved!", !r.error);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-white">Pricing Plans</h2>
          <p className="text-zinc-500 text-xs mt-0.5">Changes reflect live on the pricing page immediately.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={addPlan} className="flex items-center gap-1.5 text-sm bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 py-2 rounded-xl transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Plan
          </button>
          <button onClick={save} disabled={pending} className={saveBtn}>
            <Save className="w-3.5 h-3.5" /> {pending ? "Saving…" : "Save All Plans"}
          </button>
        </div>
      </div>

      {plans.map((plan, idx) => (
        <div key={plan.id} className="bg-[#111118] border border-zinc-800 rounded-2xl overflow-hidden">
          <div onClick={() => setExpanded(expanded === plan.id ? null : plan.id)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors cursor-pointer select-none">
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${plan.highlight ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : "bg-zinc-800 text-zinc-400 border-zinc-700"}`}>
                {plan.highlight ? "★ Featured" : "Standard"}
              </span>
              <span className="text-white font-semibold">{plan.name || "Untitled"}</span>
              <span className="text-amber-400 font-bold">${plan.price}{plan.price > 0 ? "/mo" : " Free"}</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={(e) => { e.stopPropagation(); removePlan(idx); }}
                className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              {expanded === plan.id ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
            </div>
          </div>

          {expanded === plan.id && (
            <div className="p-4 pt-0 border-t border-zinc-800 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lbl}>Plan Name</label>
                  <input value={plan.name} onChange={e => updatePlan(idx, "name", e.target.value)} className={inp} />
                </div>
                <div>
                  <label className={lbl}>Price ($/mo, 0 = free)</label>
                  <input type="number" value={plan.price} min={0} step={1} onChange={e => updatePlan(idx, "price", Number(e.target.value))} className={inp} />
                </div>
              </div>
              <div>
                <label className={lbl}>CTA Button Text</label>
                <input value={plan.cta} onChange={e => updatePlan(idx, "cta", e.target.value)} className={inp} />
              </div>
              <div>
                <label className={lbl}>Description</label>
                <textarea value={plan.description} onChange={e => updatePlan(idx, "description", e.target.value)} rows={2} className={`${inp} resize-none`} />
              </div>
              <div>
                <label className={lbl}>Features (one per line)</label>
                <textarea value={plan.features.join("\n")} onChange={e => updatePlan(idx, "features", e.target.value.split("\n").filter(Boolean))}
                  rows={Math.max(plan.features.length, 3)} className={`${inp} resize-none font-mono text-xs`} />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <div onClick={() => updatePlan(idx, "highlight", !plan.highlight)}
                  className={`relative w-9 h-5 rounded-full transition-colors ${plan.highlight ? "bg-amber-500" : "bg-zinc-700"}`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${plan.highlight ? "translate-x-4" : ""}`} />
                </div>
                <span className="text-sm text-zinc-300">Mark as featured plan</span>
              </label>
            </div>
          )}
        </div>
      ))}

      {plans.length === 0 && (
        <div className="text-center py-16 bg-[#111118] border border-zinc-800 rounded-2xl">
          <CreditCard className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 text-sm mb-4">No plans yet</p>
          <button onClick={addPlan} className="text-sm bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2 rounded-xl">Add First Plan</button>
        </div>
      )}
    </div>
  );
}

// ── ContentTab ───────────────────────────────────────────────────
function ContentTab({ initialSlides, initialFooter, showToast }: {
  initialSlides: HeroSlide[]; initialFooter: FooterSettings;
  showToast: (m: string, ok?: boolean) => void;
}) {
  const [slides, setSlides] = useState<HeroSlide[]>(initialSlides);
  const [footer, setFooter] = useState<FooterSettings>(initialFooter);
  const [expandedSlide, setExpandedSlide] = useState<number | null>(0);
  const [pending, startTransition] = useTransition();

  function updateSlide(idx: number, field: keyof HeroSlide, value: any) {
    setSlides(ss => ss.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  }

  function addSlide() {
    const newSlide: HeroSlide = {
      id: Date.now(), badge: "NEW", headline: "Commit-OS", headlineAccent: "Empowered",
      sub: "Achieve more with skin in the game.", cta: "Get Started", ctaHref: "/signup",
      secondary: "Learn More", secondaryHref: "#how"
    };
    setSlides(ss => [...ss, newSlide]);
    setExpandedSlide(slides.length);
  }

  function removeSlide(idx: number) {
    setSlides(ss => ss.filter((_, i) => i !== idx));
    setExpandedSlide(null);
  }

  function saveSlides() {
    startTransition(async () => {
      const fd = new FormData(); fd.append("slides", JSON.stringify(slides));
      const r = await saveHeroSlides(fd); showToast(r.error ?? "Slides saved!", !r.error);
    });
  }

  function saveFooterFn() {
    startTransition(async () => {
      const fd = new FormData();
      Object.entries(footer).forEach(([k, v]) => fd.append(k, String(v)));
      const r = await saveFooter(fd); showToast(r.error ?? "Footer saved!", !r.error);
    });
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-amber-400" />
            <div>
              <h2 className="font-semibold text-white">Hero Slider</h2>
              <p className="text-zinc-500 text-xs">Homepage hero slides — text, CTAs and links.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={addSlide} className="flex items-center gap-1.5 text-sm bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-3 py-2 rounded-xl transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add Slide
            </button>
            <button onClick={saveSlides} disabled={pending} className={saveBtn}>
              <Save className="w-3.5 h-3.5" /> {pending ? "Saving…" : "Save Slides"}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {slides.map((slide, idx) => (
            <div key={slide.id} className="border border-zinc-700 rounded-xl overflow-hidden">
              <div onClick={() => setExpandedSlide(expandedSlide === idx ? null : idx)}
                className="w-full flex items-center justify-between p-3.5 hover:bg-white/[0.02] transition-colors cursor-pointer select-none">
                <div className="flex items-center gap-2">
                  <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">Slide {idx + 1}</span>
                  <span className="text-zinc-400 text-sm truncate max-w-[200px]">{slide.headline} <span className="text-amber-400">{slide.headlineAccent}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={(e) => { e.stopPropagation(); removeSlide(idx); }}
                    className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  {expandedSlide === idx ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
                </div>
              </div>

              {expandedSlide === idx && (
                <div className="p-4 pt-0 border-t border-zinc-800 space-y-3">
                  <div>
                    <label className={lbl}>Badge text</label>
                    <input value={slide.badge} onChange={e => updateSlide(idx, "badge", e.target.value)} className={inp} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={lbl}>Headline</label>
                      <input value={slide.headline} onChange={e => updateSlide(idx, "headline", e.target.value)} className={inp} />
                    </div>
                    <div>
                      <label className={lbl}>Headline Accent (amber)</label>
                      <input value={slide.headlineAccent} onChange={e => updateSlide(idx, "headlineAccent", e.target.value)} className={inp} />
                    </div>
                  </div>
                  <div>
                    <label className={lbl}>Sub-text</label>
                    <textarea value={slide.sub} onChange={e => updateSlide(idx, "sub", e.target.value)} rows={2} className={`${inp} resize-none`} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className={lbl}>Primary CTA text</label><input value={slide.cta} onChange={e => updateSlide(idx, "cta", e.target.value)} className={inp} /></div>
                    <div><label className={lbl}>Primary CTA href</label><input value={slide.ctaHref} onChange={e => updateSlide(idx, "ctaHref", e.target.value)} className={inp} /></div>
                    <div><label className={lbl}>Secondary link text</label><input value={slide.secondary} onChange={e => updateSlide(idx, "secondary", e.target.value)} className={inp} /></div>
                    <div><label className={lbl}>Secondary link href</label><input value={slide.secondaryHref} onChange={e => updateSlide(idx, "secondaryHref", e.target.value)} className={inp} /></div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-amber-400" />
            <div>
              <h2 className="font-semibold text-white">Footer Content</h2>
              <p className="text-zinc-500 text-xs">Tagline, copyright text, badge and social links.</p>
            </div>
          </div>
          <button onClick={saveFooterFn} disabled={pending} className={saveBtn}>
            <Save className="w-3.5 h-3.5" /> {pending ? "Saving…" : "Save Footer"}
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className={lbl}>Tagline</label>
            <textarea value={footer.tagline} onChange={e => setFooter(f => ({ ...f, tagline: e.target.value }))} rows={2} className={`${inp} resize-none`} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={lbl}>Copyright text</label><input value={footer.copyright} onChange={e => setFooter(f => ({ ...f, copyright: e.target.value }))} className={inp} /></div>
            <div><label className={lbl}>Footer badge text</label><input value={footer.badge} onChange={e => setFooter(f => ({ ...f, badge: e.target.value }))} className={inp} /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className={lbl}>Twitter URL</label><input value={footer.twitter_url} onChange={e => setFooter(f => ({ ...f, twitter_url: e.target.value }))} placeholder="#" className={inp} /></div>
            <div><label className={lbl}>GitHub URL</label><input value={footer.github_url} onChange={e => setFooter(f => ({ ...f, github_url: e.target.value }))} placeholder="#" className={inp} /></div>
            <div><label className={lbl}>Email / mailto URL</label><input value={footer.email_url} onChange={e => setFooter(f => ({ ...f, email_url: e.target.value }))} placeholder="#" className={inp} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── SettingsTab ──────────────────────────────────────────────────
function SettingsTab({ initialSettings, showToast }: { initialSettings: SysSettings; showToast: (m: string, ok?: boolean) => void }) {
  const [s, setS] = useState<SysSettings>(initialSettings);
  const [pending, startTransition] = useTransition();

  function set(field: keyof SysSettings, value: any) {
    setS(prev => ({ ...prev, [field]: value }));
  }

  function save() {
    startTransition(async () => {
      const fd = new FormData();
      Object.entries(s).forEach(([k, v]) => fd.append(k, String(v)));
      const r = await saveSystemSettings(fd); showToast(r.error ?? "Settings saved!", !r.error);
    });
  }

  const Toggle = ({ field, label, desc }: { field: keyof SysSettings; label: string; desc?: string }) => (
    <label className="flex items-center justify-between p-3 bg-zinc-900/50 border border-zinc-800 rounded-xl cursor-pointer hover:border-zinc-700 transition-colors select-none">
      <div>
        <p className="text-sm text-white font-medium">{label}</p>
        {desc && <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>}
      </div>
      <div onClick={() => set(field, !s[field])}
        className={`relative w-10 h-[22px] rounded-full transition-colors shrink-0 ${s[field] ? "bg-amber-500" : "bg-zinc-700"}`}>
        <span className={`absolute top-[3px] left-[3px] w-4 h-4 bg-white rounded-full shadow transition-transform ${s[field] ? "translate-x-[18px]" : ""}`} />
      </div>
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Site Identity</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={lbl}>Site Name</label>
            <input value={s.site_name ?? "Commit-OS"} onChange={e => set("site_name", e.target.value)} className={inp} />
          </div>
          <div>
            <label className={lbl}>Site Tagline</label>
            <input value={s.site_tagline ?? "Commit. Or pay the price."} onChange={e => set("site_tagline", e.target.value)} className={inp} />
          </div>
        </div>
      </div>

      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Penalty Rules</h3>
          <p className="text-zinc-500 text-xs mt-1">Single-user programs use a fixed system penalty.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={lbl}>Single Plan: Penalty per day ($)</label>
            <input type="number" value={s.single_penalty_per_day ?? 1} min={0.5} step={0.5} onChange={e => set("single_penalty_per_day", Number(e.target.value))} className={inp} />
          </div>
          <div>
            <label className={lbl}>Grace Period (minutes)</label>
            <input type="number" value={s.default_grace_period_minutes ?? 60} min={0} max={1440} onChange={e => set("default_grace_period_minutes", Number(e.target.value))} className={inp} />
          </div>
        </div>
      </div>

      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Payments</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Toggle field="google_pay_enabled" label="Google Pay" desc="For Web/Android" />
            <div>
              <label className={lbl}>Google Merchant ID</label>
              <input value={s.google_pay_merchant_id ?? ""} onChange={e => set("google_pay_merchant_id", e.target.value)} placeholder="merchant.com.example" className={inp} />
            </div>
          </div>
          <div className="space-y-4">
            <Toggle field="apple_pay_enabled" label="Apple Pay" desc="For iOS/Safari" />
            <div>
              <label className={lbl}>Apple Merchant ID</label>
              <input value={s.apple_pay_merchant_id ?? ""} onChange={e => set("apple_pay_merchant_id", e.target.value)} placeholder="merchant.com.example" className={inp} />
            </div>
          </div>
        </div>
        <div>
          <label className={lbl}>Processing Fee (%)</label>
          <input type="number" value={s.google_pay_fee_percent ?? 5} min={0} max={50} step={0.5} onChange={e => set("google_pay_fee_percent", Number(e.target.value))} className={inp} />
        </div>
      </div>

      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Platform</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={lbl}>Penalty Fee (%)</label>
            <input type="number" value={s.platform_fee_percent ?? 0} min={0} max={50} step={0.5} onChange={set ? e => set("platform_fee_percent", Number(e.target.value)) : undefined} className={inp} />
          </div>
          <div>
            <label className={lbl}>Max Wallet ($)</label>
            <input type="number" value={s.max_wallet_balance ?? 10000} min={10} onChange={e => set("max_wallet_balance", Number(e.target.value))} className={inp} />
          </div>
        </div>
        <Toggle field="require_email_verification" label="Email Verification" />
        <Toggle field="maintenance_mode" label="Maintenance Mode" />
      </div>

      <button onClick={save} disabled={pending} className={saveBtn}>
        <Save className="w-3.5 h-3.5" /> {pending ? "Saving..." : "Save All Settings"}
      </button>
    </div>
  );
}

// ── Shared ──────────────────────────────────────────────────────
function Empty({ icon: Icon, text }: { icon: React.ElementType; text: string }) {
  return (
    <div className="text-center py-16">
      <Icon className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
      <p className="text-zinc-500 text-sm">{text}</p>
    </div>
  );
}
