import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { amount, reference } = await req.json();
  if (!amount || Number(amount) <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

  // Verify Paystack transaction if reference provided
  if (reference && !reference.startsWith("MOCK_REF_")) {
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

      // Verify amount matches (Paystack amount is in kobo/cents)
      const verifiedAmount = paystackData.data.amount / 100 / 1600; // Adjust for your rate
      if (verifiedAmount < amount * 0.99) { // 1% tolerance
        return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
      }
    } catch (err) {
      console.error("Paystack verification error:", err);
      return NextResponse.json({ error: "Internal server error during verification" }, { status: 500 });
    }
  }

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
    description: reference ? (reference.startsWith("MOCK_REF_") ? `Funds added via Mock Payment` : `Funds added via Paystack (Ref: ${reference})`) : "Manual deposit",
    status: "completed",
    is_virtual: false,
  });

  return NextResponse.json({ balance: newBalance });
}
