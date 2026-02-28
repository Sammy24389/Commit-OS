import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Wallet, ArrowUpRight, ArrowDownLeft, TrendingDown } from "lucide-react";
import WalletActions from "@/components/WalletActions";

export default async function WalletPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

    const [{ data: profile }, { data: transactions }, { data: settings }] = await Promise.all([
      supabase.from("profiles").select("wallet_balance").eq("id", user.id).single(),
      supabase.from("wallet_transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
      supabase.from("site_settings").select("value").eq("key", "system_settings").maybeSingle(),
    ]);

    const sysSettings = settings?.value || {};
    const balance = profile?.wallet_balance ?? 0;
    const virtualBalance = profile?.virtual_balance ?? 0;
  const totalDeposited = transactions?.filter((t) => t.type === "deposit" && t.status === "completed").reduce((a, t) => a + t.amount, 0) ?? 0;
  const totalPenalties = transactions?.filter((t) => t.type === "penalty_debit" && t.status === "completed").reduce((a, t) => a + Math.abs(t.amount), 0) ?? 0;
  const totalEarned = transactions?.filter((t) => t.type === "penalty_credit" && t.status === "completed").reduce((a, t) => a + t.amount, 0) ?? 0;

  const typeIcon = (type: string) => {
    if (type === "deposit") return <ArrowDownLeft className="w-4 h-4 text-green-400" />;
    if (type === "withdrawal") return <ArrowUpRight className="w-4 h-4 text-red-400" />;
    if (type === "penalty_debit") return <TrendingDown className="w-4 h-4 text-red-400" />;
    if (type === "penalty_credit") return <ArrowDownLeft className="w-4 h-4 text-green-400" />;
    return <Wallet className="w-4 h-4 text-zinc-400" />;
  };

  const typeLabel = (type: string) => {
    const labels: Record<string, string> = { deposit: "Deposit", withdrawal: "Withdrawal", penalty_debit: "Penalty Paid", penalty_credit: "Penalty Received", subscription: "Subscription" };
    return labels[type] ?? type;
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Wallet</h1>
        <p className="text-zinc-400 mt-1">Manage your funds and view transaction history.</p>
      </div>

      {/* Balance card */}
      <div className="bg-gradient-to-br from-amber-600 via-amber-500 to-orange-500 rounded-2xl p-6 mb-6 shadow-xl shadow-amber-500/20">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-amber-100 text-sm mb-1">Available Balance</p>
            <p className="text-4xl font-extrabold text-white">${balance.toFixed(2)}</p>
          </div>
          <Wallet className="w-8 h-8 text-amber-200" />
        </div>
        <WalletActions balance={balance} settings={sysSettings} />
      </div>

      {/* Virtual Balance card (if non-zero) */}
      {(virtualBalance !== 0) && (
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-zinc-500 text-sm mb-1">Virtual Ledger (Settled Externally)</p>
              <p className={`text-2xl font-bold ${virtualBalance >= 0 ? "text-green-400" : "text-red-400"}`}>
                {virtualBalance >= 0 ? "+" : ""}${virtualBalance.toFixed(2)}
              </p>
              <p className="text-zinc-600 text-xs mt-1">
                {virtualBalance < 0 
                  ? "You owe this amount to your partners/group pool." 
                  : "You are owed this amount from your partners."}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
              <TrendingDown className={`w-5 h-5 ${virtualBalance >= 0 ? "rotate-180 text-green-500" : "text-red-500"}`} />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Deposited", value: totalDeposited, color: "text-green-400" },
          { label: "Penalties Paid", value: totalPenalties, color: "text-red-400" },
          { label: "Penalties Earned", value: totalEarned, color: "text-amber-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-xl p-4">
            <p className="text-zinc-400 text-xs mb-1">{label}</p>
            <p className={`text-lg font-bold ${color}`}>${value.toFixed(2)}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#111118] border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-zinc-800">
          <h2 className="font-semibold text-white">Transaction History</h2>
        </div>
        {transactions && transactions.length > 0 ? (
          <div className="divide-y divide-zinc-800/50">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                  {typeIcon(t.type)}
                </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white text-sm font-medium">{typeLabel(t.type)}</p>
                      {t.is_virtual && (
                        <span className="text-[10px] bg-zinc-800 text-zinc-500 border border-zinc-700 px-1.5 py-0.5 rounded-md font-medium uppercase tracking-wider">Virtual</span>
                      )}
                    </div>
                    {t.description && <p className="text-zinc-500 text-xs truncate">{t.description}</p>}
                    <p className="text-zinc-600 text-xs">{new Date(t.created_at).toLocaleDateString()}</p>
                  </div>
                <div className="text-right shrink-0">
                  <p className={`font-semibold text-sm ${t.amount >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {t.amount >= 0 ? "+" : ""}${Math.abs(t.amount).toFixed(2)}
                  </p>
                  <p className="text-zinc-600 text-xs">bal: ${t.balance_after.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Wallet className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm">No transactions yet</p>
            <p className="text-zinc-600 text-xs mt-1">Add funds to get started with Google Pay</p>
          </div>
        )}
      </div>
    </div>
  );
}
