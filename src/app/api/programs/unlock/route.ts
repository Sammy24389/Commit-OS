import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { programId, reference, amount } = await req.json();
  if (!programId) return NextResponse.json({ error: "Program ID is required" }, { status: 400 });

  // Fetch participant data
  const { data: participant, error: partError } = await supabase
    .from("program_participants")
    .select("*, programs(name, penalty_amount)")
    .eq("program_id", programId)
    .eq("user_id", user.id)
    .single();

  if (partError || !participant) {
    return NextResponse.json({ error: "Participant not found" }, { status: 404 });
  }

  if (!participant.is_locked) {
    return NextResponse.json({ error: "Program is not locked" }, { status: 400 });
  }

  const penaltyToPay = participant.unpaid_penalty_balance || 1;

  // Handle payment (Paystack reference or wallet)
  if (reference) {
    if (!reference.startsWith("MOCK_REF_")) {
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
        const verifiedAmount = paystackData.data.amount / 100 / 1600; 
        if (verifiedAmount < penaltyToPay * 0.99) {
          return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
        }
      } catch (err) {
        console.error("Paystack verification error:", err);
        return NextResponse.json({ error: "Internal server error during verification" }, { status: 500 });
      }
    }
    // Log transaction for reference payment
    await supabase.from("wallet_transactions").insert({
      user_id: user.id,
      type: "unlock_payment",
      amount: 0, // Reference payment doesn't change wallet balance
      description: reference.startsWith("MOCK_REF_") ? `Unlocked program (Mock): ${participant.programs.name}` : `Unlocked program (Paystack): ${participant.programs.name}`,
      reference_id: programId,
      reference_type: "program",
      status: "completed",
    });
  } else {
    // Wallet deduction logic
    const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", user.id).single();
    if (!profile || profile.wallet_balance < penaltyToPay) {
      return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
    }

    const newBal = profile.wallet_balance - penaltyToPay;
    await supabase.from("profiles").update({ wallet_balance: newBal }).eq("id", user.id);
    await supabase.from("wallet_transactions").insert({
      user_id: user.id,
      type: "unlock_payment",
      amount: -penaltyToPay,
      balance_before: profile.wallet_balance,
      balance_after: newBal,
      description: `Unlocked program (Wallet): ${participant.programs.name}`,
      reference_id: programId,
      reference_type: "program",
      status: "completed",
    });
  }

  // Unlock participant
  await supabase
    .from("program_participants")
    .update({
      is_locked: false,
      unpaid_penalty_balance: 0,
      status: "active", // Ensure status is active
    })
    .eq("program_id", programId)
    .eq("user_id", user.id);

  return NextResponse.json({ success: true });
}
