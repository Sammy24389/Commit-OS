import { createServiceClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const now = new Date();

  // Find active programs that have ended
  const { data: endedPrograms } = await supabase
    .from("programs")
    .select("*")
    .eq("status", "active")
    .lt("end_date", now.toISOString());

  if (!endedPrograms || endedPrograms.length === 0) {
    return NextResponse.json({ processed: 0 });
  }

  let processed = 0;

  for (const program of endedPrograms) {
    // 1. Mark as completed
    await supabase.from("programs").update({ status: "completed" }).eq("id", program.id);

    // 2. Handle Group Pool distribution
    if (program.penalty_receiver === "group_pool" && program.pool_balance > 0) {
      const { data: participants } = await supabase
        .from("program_participants")
        .select("user_id, total_defaults")
        .eq("program_id", program.id)
        .eq("status", "active");

      if (participants && participants.length > 0) {
        // Distribute to "winners" (those with fewest defaults, or all if everyone defaulted)
        const minDefaults = Math.min(...participants.map(p => p.total_defaults));
        const winners = participants.filter(p => p.total_defaults === minDefaults);
        
        const share = program.pool_balance / winners.length;

          for (const winner of winners) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("wallet_balance, virtual_balance")
              .eq("id", winner.user_id)
              .single();

            if (profile) {
              const isReal = program.is_real_money;
              const oldBal = isReal ? profile.wallet_balance : profile.virtual_balance;
              const newBal = (oldBal || 0) + share;
              
              if (isReal) {
                await supabase.from("profiles").update({ wallet_balance: newBal }).eq("id", winner.user_id);
              } else {
                await supabase.from("profiles").update({ virtual_balance: newBal }).eq("id", winner.user_id);
              }

              await supabase.from("wallet_transactions").insert({
                user_id: winner.user_id,
                type: "penalty_credit",
                amount: share,
                balance_before: oldBal,
                balance_after: newBal,
                description: `Group pool share from "${program.name}" completion (${isReal ? "Real" : "Virtual"})`,
                reference_id: program.id,
                reference_type: "program_completion",
                status: "completed",
                is_virtual: !isReal,
              });

            await supabase.from("notifications").insert({
              user_id: winner.user_id,
              type: "general",
              title: "Group Pool Distributed!",
              message: `Congratulations! You received $${share.toFixed(2)} from the group pool of "${program.name}".`,
              data: { program_id: program.id },
            });
          }
        }
      }
    } else {
      // Notify all participants about completion
      const { data: participants } = await supabase
        .from("program_participants")
        .select("user_id")
        .eq("program_id", program.id)
        .eq("status", "active");
      
      if (participants) {
        for (const p of participants) {
          await supabase.from("notifications").insert({
            user_id: p.user_id,
            type: "general",
            title: "Program Completed",
            message: `The program "${program.name}" has officially ended. Great job staying accountable!`,
            data: { program_id: program.id },
          });
        }
      }
    }

    processed++;
  }

  return NextResponse.json({ processed, timestamp: now.toISOString() });
}
