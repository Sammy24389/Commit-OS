"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  Target,
  CheckCircle,
  Wallet,
  Bell,
  Zap,
  LogOut,
  Menu,
  X,
  Settings,
} from "lucide-react";
import { useState } from "react";
import type { Profile } from "@/lib/supabase/types";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/programs", label: "Programs", icon: Target },
  { href: "/checkin", label: "Check In", icon: CheckCircle },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export default function Sidebar({ profile }: { profile: Profile | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-zinc-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-black" fill="currentColor" />
            </div>
            <span className="font-extrabold text-white tracking-tight text-lg">Commit-OS</span>
          </div>

      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-amber-500 text-black"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}

          {/* Admin link — visible to admins */}
          {profile?.role === "admin" && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-amber-500 text-black"
                  : "text-amber-400 hover:text-amber-300 hover:bg-amber-900/20"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              Admin Panel
            </Link>
          )}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-zinc-800/50">
        <div className="flex items-center gap-3 px-3 py-2.5 mb-0.5">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0">
            <span className="text-amber-400 text-xs font-bold">
              {(profile?.full_name ?? profile?.email ?? "?")[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{profile?.full_name ?? "User"}</p>
            <p className="text-zinc-500 text-xs truncate">${(profile?.wallet_balance ?? 0).toFixed(2)} balance</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-[#0a0a0f] border-b border-zinc-800/50 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-black" fill="currentColor" />
            </div>
            <span className="font-extrabold text-white text-sm tracking-tight">Commit-OS</span>
          </div>

        <div className="flex items-center gap-2">
            {profile?.role === "admin" && (
              <Link
                href="/admin"
                className="text-amber-400 hover:text-amber-300 p-1"
              >
                <Settings className="w-5 h-5" />
              </Link>
            )}
          <button onClick={() => setOpen(!open)} className="text-zinc-400 hover:text-white p-1">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/60"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div className={`lg:hidden fixed top-0 left-0 bottom-0 z-40 w-64 bg-[#0d0d15] border-r border-zinc-800/50 transform transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <NavContent />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-[#0d0d15] border-r border-zinc-800/50 z-20">
        <NavContent />
      </div>

      {/* Mobile top spacer */}
      <div className="lg:hidden h-14" />

      </>
    );
  }
