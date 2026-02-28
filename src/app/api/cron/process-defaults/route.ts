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

    const { data: activePrograms } = await supabase
      .from("programs")
      .select("id, name, checkin_frequency, penalty_amount, grace_period_minutes, penalty_receiver, is_real_money, max_participants, checkin_days, checkin_window_start, checkin_window_end")
      .eq("status", "active");

    if (!activePrograms || activePrograms.length === 0) {
      return NextResponse.json({ processed: 0 });
    }

    let processed = 0;

      for (const program of activePrograms) {
        // --- ADVANCED SCHEDULING CHECK ---
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const todayName = dayNames[now.getDay()];
        const checkinDays = (program.checkin_days as string[]) || [];

        // If specific days are set, only process on those days
        if (checkinDays.length > 0 && !checkinDays.includes(todayName)) {
          continue;
        }

        const isSingleUser = program.max_participants === 1;

        const { data: participants } = await supabase

        .from("program_participants")
        .select("user_id, is_locked, unpaid_penalty_balance")
        .eq("program_id", program.id)
        .eq("status", "active");

      if (!participants) continue;

      for (const participant of participants) {
        // Skip if already locked
        if (participant.is_locked) continue;

      let periodStart = new Date(now);
      let periodEnd = new Date(now);

        if (program.checkin_frequency === "daily") {
          const windowStart = program.checkin_window_start || "00:00:00";
          const windowEnd = program.checkin_window_end || "23:59:59";
          
          const [sH, sM] = windowStart.split(":").map(Number);
          const [eH, eM] = windowEnd.split(":").map(Number);

          periodStart.setHours(sH, sM, 0, 0);
          periodEnd.setHours(eH, eM, 59, 999);
        } else if (program.checkin_frequency === "weekly") {

        const day = now.getDay();
        periodStart.setDate(now.getDate() - day);
        periodStart.setHours(0, 0, 0, 0);
        periodEnd.setDate(periodStart.getDate() + 6);
        periodEnd.setHours(23, 59, 59, 999);
      } else {
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      }

      const gracePeriodEnd = new Date(periodEnd.getTime() + program.grace_period_minutes * 60 * 1000);
      if (now < gracePeriodEnd) continue;

      const { data: checkin } = await supabase
        .from("checkins")
        .select("id, status")
        .eq("program_id", program.id)
        .eq("user_id", participant.user_id)
        .gte("period_start", periodStart.toISOString())
        .maybeSingle();

      if (checkin?.status === "submitted") continue;

      const { data: existingDefault } = await supabase
        .from("defaults")
        .select("id")
        .eq("program_id", program.id)
        .eq("user_id", participant.user_id)
        .gte("created_at", periodStart.toISOString())
        .maybeSingle();

      if (existingDefault) continue;

      let checkinId = checkin?.id;
      if (!checkin) {
        const { data: newCheckin } = await supabase
          .from("checkins")
          .insert({
            program_id: program.id,
            user_id: participant.user_id,
            period_start: periodStart.toISOString(),
            period_end: periodEnd.toISOString(),
            submitted_at: null,
            status: "defaulted",
          })
          .select("id")
          .single();
        checkinId = newCheckin?.id;
      } else {
        await supabase.from("checkins").update({ status: "defaulted" }).eq("id", checkin.id);
      }

      if (!checkinId) continue;

      const { data: defaultRecord } = await supabase
        .from("defaults")
        .insert({
          checkin_id: checkinId,
          program_id: program.id,
          user_id: participant.user_id,
          penalty_amount: program.penalty_amount,
          status: "pending",
        })
        .select("id")
        .single();

        if (!defaultRecord) continue;

          if (isSingleUser) {
            // Single-user programs: No automatic deduction.
            // Instead, we lock the program and add to unpaid_penalty_balance.
            // Users must pay to re-enter.
            await supabase
              .from("program_participants")
              .update({ 
                is_locked: true, 
                unpaid_penalty_balance: (participant.unpaid_penalty_balance ?? 0) + (program.penalty_amount || 1),
                total_defaults: (participant.total_defaults ?? 0) + 1,
                current_streak: 0 
              })
              .eq("program_id", program.id)
              .eq("user_id", participant.user_id);

          await supabase.from("notifications").insert({
            user_id: participant.user_id,
            type: "program_locked",
            title: "Program Locked",
            message: `Your program "${program.name}" has been locked due to a missed check-in. Pay $1.00 to unlock and continue.`,
            data: { program_id: program.id },
          });

          await supabase.from("defaults").update({ status: "executed", executed_at: now.toISOString() }).eq("id", defaultRecord.id);

          processed++;
          continue;
        }

        const { data: userProfile } = await supabase

        .from("profiles")
        .select("wallet_balance, virtual_balance")
        .eq("id", participant.user_id)
        .single();

      const isReal = program.is_real_money;
      const currentBalance = isReal ? (userProfile?.wallet_balance ?? 0) : (userProfile?.virtual_balance ?? 0);
      
      // Real money only deducts what's available (system takes what it can)
      // Virtual money always deducts the full amount (ledger of debt)
      const deduction = isReal ? Math.min(program.penalty_amount, currentBalance) : program.penalty_amount;
      const newBalance = currentBalance - deduction;

      if (isReal) {
        await supabase.from("profiles").update({ wallet_balance: newBalance }).eq("id", participant.user_id);
      } else {
        await supabase.from("profiles").update({ virtual_balance: newBalance }).eq("id", participant.user_id);
      }

      await supabase.from("wallet_transactions").insert({
        user_id: participant.user_id,
        type: "penalty_debit",
        amount: -deduction,
        balance_before: currentBalance,
        balance_after: newBalance,
        description: `Penalty for missing check-in in "${program.name}" (${isReal ? "Real" : "Virtual"})`,
        reference_id: defaultRecord.id,
        reference_type: "default",
        status: "completed",
        is_virtual: !isReal,
      });

      await supabase.from("defaults").update({ status: "executed", executed_at: now.toISOString() }).eq("id", defaultRecord.id);

        // Update participant checkin count and streak
        await supabase
          .from("program_participants")
          .update({ total_defaults: (participant.total_defaults ?? 0) + 1, current_streak: 0 })
          .eq("program_id", program.id)
          .eq("user_id", participant.user_id);

        // Update Trust Score (Penalty)
        const { data: profile } = await supabase.from("profiles").select("trust_score").eq("id", participant.user_id).single();
        if (profile) {
          const newScore = Math.max(0, (Number(profile.trust_score) || 100) - 5);
          await supabase.from("profiles").update({ trust_score: newScore }).eq("id", participant.user_id);
        }

        // Add to Activity Log
        await supabase.from("activity_logs").insert({
          user_id: participant.user_id,
          program_id: program.id,
          activity_type: "penalty",
          description: `Missed a check-in for "${program.name}"`,
          metadata: { penalty_amount: program.penalty_amount }
        });


      await supabase.from("notifications").insert({
        user_id: participant.user_id,
        type: "penalty_executed",
        title: "Penalty Executed",
        message: `$${deduction.toFixed(2)} was deducted from your wallet for missing a check-in in "${program.name}".`,
        data: { program_id: program.id, default_id: defaultRecord.id },
      });

      // --- Distribution Logic ---
      if (deduction > 0) {
        if (program.penalty_receiver === "partner") {
          // Find other active participants to distribute the penalty to
          const otherParticipants = participants.filter((p) => p.user_id !== participant.user_id);
          if (otherParticipants.length > 0) {
            const share = deduction / otherParticipants.length;
            for (const other of otherParticipants) {
              const { data: otherProfile } = await supabase
                .from("profiles")
                .select("wallet_balance, virtual_balance")
                .eq("id", other.user_id)
                .single();

              if (otherProfile) {
                const oldBal = isReal ? otherProfile.wallet_balance : otherProfile.virtual_balance;
                const newBal = (oldBal || 0) + share;
                
                if (isReal) {
                  await supabase.from("profiles").update({ wallet_balance: newBal }).eq("id", other.user_id);
                } else {
                  await supabase.from("profiles").update({ virtual_balance: newBal }).eq("id", other.user_id);
                }

                await supabase.from("wallet_transactions").insert({
                  user_id: other.user_id,
                  type: "penalty_credit",
                  amount: share,
                  balance_before: oldBal,
                  balance_after: newBal,
                  description: `Penalty share from a partner in "${program.name}" (${isReal ? "Real" : "Virtual"})`,
                  reference_id: defaultRecord.id,
                  reference_type: "default",
                  status: "completed",
                  is_virtual: !isReal,
                });
                await supabase.from("notifications").insert({
                  user_id: other.user_id,
                  type: "penalty_received",
                  title: "Penalty Received",
                  message: `You received $${share.toFixed(2)} because a partner missed their check-in in "${program.name}".`,
                  data: { program_id: program.id, default_id: defaultRecord.id },
                });
              }
            }
          }
        } else if (program.penalty_receiver === "group_pool") {
          // Add to program pool balance
          const { data: prog } = await supabase.from("programs").select("pool_balance").eq("id", program.id).single();
          if (prog) {
            await supabase.from("programs").update({
              pool_balance: (prog.pool_balance || 0) + deduction,
            }).eq("id", program.id);
          }
        }
      }

      processed++;
    }
  }

  return NextResponse.json({ processed, timestamp: now.toISOString() });
}
