"use server";

import { createClient, createServiceClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/dashboard");
  return { supabase, adminId: user.id };
}

type Result = { error?: string };

// ─── USER ACTIONS ────────────────────────────────────────────
export async function createNewUser(formData: FormData): Promise<Result> {
  try {
    await requireAdmin();
    const serviceClient = createServiceClient();
    
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("fullName") as string;
    const role = formData.get("role") as string || "user";

    if (!email || !password) return { error: "Email and password are required" };

    // 1. Create user in auth.users
    const { data: authData, error: authError } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName }
    });

    if (authError) return { error: authError.message };
    if (!authData.user) return { error: "Failed to create user" };

    // 2. Profile is automatically created by trigger, so we just update the role if needed
    // However, the trigger handle_new_user might not pick up metadata. 
    // Let's manually update the profile just in case or to set the role
    const { error: profileError } = await serviceClient.from("profiles").update({
      role,
      full_name: fullName
    }).eq("id", authData.user.id);

    if (profileError) return { error: profileError.message };

    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function suspendUser(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("profiles").update({ role: "suspended" }).eq("id", formData.get("id") as string);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function restoreUser(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("profiles").update({ role: "user" }).eq("id", formData.get("id") as string);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function makeAdmin(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("profiles").update({ role: "admin" }).eq("id", formData.get("id") as string);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function removeAdmin(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    // Prevent self-demotion if desired, but for now we'll allow it if they really want
    const { error } = await supabase.from("profiles").update({ role: "user" }).eq("id", formData.get("id") as string);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function adjustWallet(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const userId = formData.get("userId") as string;
    const amount = parseFloat(formData.get("amount") as string);
    const note = formData.get("note") as string;
    if (isNaN(amount)) return { error: "Invalid amount" };
    const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", userId).single();
    const current = Number(profile?.wallet_balance ?? 0);
    const { error } = await supabase.from("profiles").update({ wallet_balance: current + amount }).eq("id", userId);
    if (error) return { error: error.message };
    await supabase.from("wallet_transactions").insert({
      user_id: userId,
      type: amount >= 0 ? "admin_credit" : "admin_debit",
      amount,
      status: "completed",
      description: note || "Admin wallet adjustment",
    });
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

// ─── PROGRAM ACTIONS ─────────────────────────────────────────
export async function closeProgram(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("programs").update({ status: "completed" }).eq("id", formData.get("id") as string);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

// ─── DEFAULT ACTIONS ─────────────────────────────────────────
export async function enforceDefault(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const id = formData.get("id") as string;
    const { data: def } = await supabase.from("defaults").select("user_id, penalty_amount, program_id").eq("id", id).single();
    if (!def) return { error: "Default not found" };
    const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", def.user_id).single();
    const current = Number(profile?.wallet_balance ?? 0);
    const deduction = Number(def.penalty_amount);
    await supabase.from("profiles").update({ wallet_balance: current - deduction }).eq("id", def.user_id);
    const { error } = await supabase.from("defaults").update({ status: "enforced", executed_at: new Date().toISOString() }).eq("id", id);
    if (error) return { error: error.message };
    await supabase.from("wallet_transactions").insert({
      user_id: def.user_id, type: "penalty_debit", amount: -deduction,
      status: "completed", description: "Penalty enforced by admin",
    });
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function dismissDefault(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const { error } = await supabase.from("defaults").update({ status: "dismissed" }).eq("id", formData.get("id") as string);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

// ─── DISPUTE ACTIONS ─────────────────────────────────────────
export async function resolveDispute(formData: FormData): Promise<Result> {
  try {
    const { supabase, adminId } = await requireAdmin();
    const id = formData.get("id") as string;
    const notes = formData.get("notes") as string;
    const { error } = await supabase.from("disputes").update({
      status: "resolved", admin_notes: notes,
      resolved_by: adminId, resolved_at: new Date().toISOString(),
    }).eq("id", id);
    if (error) return { error: error.message };
    revalidatePath("/admin");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

// ─── SITE SETTINGS ───────────────────────────────────────────
export async function saveSystemSettings(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const settings = {
      single_penalty_per_day: parseFloat(formData.get("single_penalty_per_day") as string) || 1,
      google_pay_enabled: formData.get("google_pay_enabled") === "true",
      google_pay_merchant_id: formData.get("google_pay_merchant_id") as string || "",
      apple_pay_enabled: formData.get("apple_pay_enabled") === "true",
      apple_pay_merchant_id: formData.get("apple_pay_merchant_id") as string || "",
      google_pay_fee_percent: parseFloat(formData.get("google_pay_fee_percent") as string) || 5,
      platform_fee_percent: parseFloat(formData.get("platform_fee_percent") as string) || 0,
      max_wallet_balance: parseFloat(formData.get("max_wallet_balance") as string) || 10000,
      default_grace_period_minutes: parseInt(formData.get("default_grace_period_minutes") as string) || 60,
      require_email_verification: formData.get("require_email_verification") === "true",
      maintenance_mode: formData.get("maintenance_mode") === "true",
      site_name: formData.get("site_name") as string || "Commit-OS",
      site_tagline: formData.get("site_tagline") as string || "Commit. Or pay the price.",
    };
    const { error } = await supabase.from("site_settings").upsert({ key: "system_settings", value: settings, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    revalidatePath("/admin");
    revalidatePath("/");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function savePricingPlans(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const raw = formData.get("plans") as string;
    let plans: unknown;
    try { plans = JSON.parse(raw); } catch { return { error: "Invalid JSON" }; }
    const { error } = await supabase.from("site_settings").upsert({ key: "pricing_plans", value: plans, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    revalidatePath("/admin");
    revalidatePath("/pricing");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function saveHeroSlides(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const raw = formData.get("slides") as string;
    let slides: unknown;
    try { slides = JSON.parse(raw); } catch { return { error: "Invalid JSON" }; }
    const { error } = await supabase.from("site_settings").upsert({ key: "hero_slides", value: slides, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    revalidatePath("/admin");
    revalidatePath("/");
    return {};
  } catch (e: any) { return { error: e.message }; }
}

export async function saveFooter(formData: FormData): Promise<Result> {
  try {
    const { supabase } = await requireAdmin();
    const footer = {
      tagline: formData.get("tagline") as string,
      copyright: formData.get("copyright") as string,
      badge: formData.get("badge") as string,
      twitter_url: formData.get("twitter_url") as string,
      github_url: formData.get("github_url") as string,
      email_url: formData.get("email_url") as string,
    };
    const { error } = await supabase.from("site_settings").upsert({ key: "footer", value: footer, updated_at: new Date().toISOString() });
    if (error) return { error: error.message };
    revalidatePath("/admin");
    revalidatePath("/");
    return {};
  } catch (e: any) { return { error: e.message }; }
}
