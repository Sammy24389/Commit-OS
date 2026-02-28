import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan_id, reference } = await req.json();
  if (!plan_id) return NextResponse.json({ error: "Plan ID required" }, { status: 400 });

  // Get plan details
  const { data: plansRow } = await supabase.from("site_settings").select("value").eq("key", "pricing_plans").maybeSingle();
  const plans = (plansRow?.value as any[]) || [];
  const plan = plans.find((p: any) => p.id === plan_id);

  if (!plan) return NextResponse.json({ error: "Invalid plan ID" }, { status: 404 });

  // Verify Paystack transaction if reference provided
  if (reference && plan.price > 0 && !reference.startsWith("MOCK_REF_")) {
    try {
      const paystackRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      });
      const paystackData = await paystackRes.json();

      if (!paystackRes.ok || !paystackData.status || paystackData.data.status !== "success") {
        return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
      }
    } catch (err) {
      console.error("Paystack verification error:", err);
      return NextResponse.json({ error: "Internal server error during verification" }, { status: 500 });
    }
  }

  // Handle current subscription (deactivate existing ones)
  await supabase
    .from("user_subscriptions")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("status", "active");

  // Create new subscription
  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(startDate.getMonth() + 1);

  const { error } = await supabase.from("user_subscriptions").insert({
    user_id: user.id,
    plan_id: plan_id,
    status: "active",
    current_period_start: startDate.toISOString(),
    current_period_end: endDate.toISOString(),
    cancel_at_period_end: false,
  });

  if (error) {
    console.error("Subscription insert error:", error);
    return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 });
  }

  // Record wallet transaction for the payment
  if (plan.price > 0) {
    await supabase.from("wallet_transactions").insert({
      user_id: user.id,
      type: "subscription",
      amount: -plan.price,
      balance_before: 0,
      balance_after: 0,
      description: `Subscription to ${plan.name} plan via ${reference?.startsWith("MOCK_REF_") ? "Mock Payment" : "Paystack"} (Ref: ${reference})`,
      status: "completed",
    });
  }

  return NextResponse.json({ success: true });
}
