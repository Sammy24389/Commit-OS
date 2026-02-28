import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminClient from "./AdminClient";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/dashboard");

  const params = await searchParams;
  const tab = params.tab ?? "overview";

  let data;
  try {
    data = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("programs").select("*", { count: "exact", head: true }),
      supabase.from("defaults").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("disputes").select("*", { count: "exact", head: true }).eq("status", "open"),
      supabase.from("profiles").select("id, full_name, email, wallet_balance, role, created_at").order("created_at", { ascending: false }).limit(50),
      supabase.from("programs").select("id, name, status, program_type, penalty_amount, pool_balance, created_at, creator_id, profiles!programs_creator_id_fkey(full_name, email)").order("created_at", { ascending: false }).limit(50),
      supabase.from("defaults").select("id, user_id, program_id, penalty_amount, status, created_at, profiles!defaults_user_id_fkey(full_name, email), programs(name)").eq("status", "pending").order("created_at", { ascending: false }).limit(50),
      supabase.from("disputes").select("id, reason, status, admin_notes, created_at, raised_by, profiles!disputes_raised_by_fkey(full_name, email), defaults(penalty_amount)").eq("status", "open").order("created_at", { ascending: false }).limit(50),
      supabase.from("site_settings").select("key, value"),
    ]);
  } catch (err: any) {
    console.error("AdminPage fetch error:", err);
    throw err;
  }

  const [
    { count: userCount },
    { count: programCount },
    { count: defaultCount },
    { count: disputeCount },
    { data: users },
    { data: programs },
    { data: defaults },
    { data: disputes },
    { data: settingsRows },
  ] = data;

  const settingsMap = Object.fromEntries((settingsRows ?? []).map((r) => [r.key, r.value]));

  console.log("AdminPage data fetched", {
    userCount, programCount, defaultCount, disputeCount,
    usersLen: users?.length,
    programsLen: programs?.length,
    defaultsLen: defaults?.length,
    disputesLen: disputes?.length,
    settingsKeys: Object.keys(settingsMap)
  });

    const defaultSysSettings = {
      single_penalty_per_day: 1, google_pay_enabled: true, google_pay_fee_percent: 5,
      platform_fee_percent: 0, max_wallet_balance: 10000, default_grace_period_minutes: 60,
      require_email_verification: false, maintenance_mode: false,
      site_name: "Commit-OS", site_tagline: "Commit. Or pay the price.",
    };
    const defaultFooter = {
      tagline: "The accountability platform that puts skin in the game.", copyright: "© 2026 Commit-OS",
      badge: "Trusted by accountability-driven teams", twitter_url: "#", github_url: "#", email_url: "#",
    };


  return (
    <AdminClient
      tab={tab}
      userCount={userCount ?? 0}
      programCount={programCount ?? 0}
      defaultCount={defaultCount ?? 0}
      disputeCount={disputeCount ?? 0}
      users={users ?? []}
      programs={programs ?? []}
      defaults={defaults ?? []}
      disputes={disputes ?? []}
      sysSettings={{ ...defaultSysSettings, ...(settingsMap.system_settings ?? {}) }}
      pricingPlans={settingsMap.pricing_plans ?? []}
      heroSlides={settingsMap.hero_slides ?? []}
      footerSettings={{ ...defaultFooter, ...(settingsMap.footer ?? {}) }}
    />
  );
}
