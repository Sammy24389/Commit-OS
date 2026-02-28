import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { amount } = await req.json();
  const amt = Number(amount);
  if (!amt || amt <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

  const { data: profile } = await supabase.from("profiles").select("wallet_balance").eq("id", user.id).single();
  const currentBalance = profile?.wallet_balance ?? 0;

  if (amt > currentBalance) return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });

  const newBalance = currentBalance - amt;
  await supabase.from("profiles").update({ wallet_balance: newBalance }).eq("id", user.id);
  await supabase.from("wallet_transactions").insert({
    user_id: user.id,
    type: "withdrawal",
    amount: -amt,
    balance_before: currentBalance,
    balance_after: newBalance,
    description: "Manual withdrawal",
    status: "completed",
  });

  return NextResponse.json({ balance: newBalance });
}
