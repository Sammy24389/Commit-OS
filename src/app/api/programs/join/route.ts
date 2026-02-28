import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { invite_code } = await req.json();
    if (!invite_code) return NextResponse.json({ error: "Invite code required" }, { status: 400 });

    // --- LOOPHOLE PREVENTION ---
    // Check if user is locked out of any program
    const { data: lockedParticipants } = await supabase
      .from("program_participants")
      .select("id")
      .eq("user_id", user.id)
      .eq("is_locked", true);
    
    if (lockedParticipants && lockedParticipants.length > 0) {
      return NextResponse.json({ error: "Your account is locked due to unpaid penalties. Please settle your debts before joining new programs." }, { status: 403 });
    }

    const { data: program } = await supabase
    .from("programs")
    .select("id, name, max_participants, status, is_real_money, commitment_amount")
    .eq("invite_code", invite_code.toUpperCase())
    .single();

  if (!program) return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
  if (program.status !== "active" && program.status !== "pending") {
    return NextResponse.json({ error: "Program is not accepting members" }, { status: 400 });
  }

  // Check commitment if it's a real money program
  if (program.is_real_money && program.commitment_amount > 0) {
    const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", user.id).single();
    if ((profile?.wallet_balance ?? 0) < program.commitment_amount) {
      return NextResponse.json({ error: "Insufficient wallet balance for commitment deposit. Please top up." }, { status: 400 });
    }

    // Deduct commitment from wallet
    const newBalance = (profile?.wallet_balance ?? 0) - program.commitment_amount;
    await supabase.from("profiles").update({ wallet_balance: newBalance }).eq("id", user.id);

    // Record transaction
    await supabase.from("wallet_transactions").insert({
      user_id: user.id,
      type: "penalty_debit", // Using penalty_debit as a catch-all for now
      amount: -program.commitment_amount,
      balance_before: profile?.wallet_balance ?? 0,
      balance_after: newBalance,
      description: `Commitment deposit for program "${program.name}"`,
      reference_id: program.id,
      reference_type: "program",
      status: "completed",
      is_virtual: false,
    });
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
