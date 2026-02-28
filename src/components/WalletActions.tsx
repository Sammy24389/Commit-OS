"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ArrowDownLeft, ArrowUpRight, Loader2, CreditCard } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import MockPaymentModal from "./MockPaymentModal";

// Set to true to use mock payments for testing and investor views
const MOCK_PAYMENTS = true;

export default function WalletActions({ balance, settings = {} }: { balance: number; settings?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"deposit" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showMock, setShowMock] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, [supabase]);

  async function handlePayment() {
    if (!amount || Number(amount) <= 0) { toast.error("Enter a valid amount"); return; }
    if (!user) { toast.error("Please log in to deposit"); return; }

    if (MOCK_PAYMENTS) {
      setShowMock(true);
      return;
    }

    setPayLoading(true);
    try {
      const PaystackPop = (await import("@paystack/inline-js")).default;
      const paystack = new (PaystackPop as any)();
      paystack.newTransaction({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
        email: user.email || "",
        amount: Number(amount) * 100 * 1600, // Assuming NGN and 1600 rate for demo
        currency: "NGN",
        onSuccess: (transaction: any) => {
          toast.success("Payment successful!");
          processDeposit(Number(amount), transaction.reference);
        },
        onCancel: () => {
          setPayLoading(false);
          toast.error("Payment cancelled");
        },
        onError: (err: any) => {
          setPayLoading(false);
          toast.error("Payment error: " + err.message);
        }
      });
    } catch (err: any) {
      console.error("Paystack error:", err);
      setPayLoading(false);
      toast.error("Failed to initialize payment");
    }
  }

  async function processDeposit(amt: number, reference?: string) {
    const res = await fetch("/api/wallet/deposit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amt, reference }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Deposit failed");
    } else {
      toast.success(`$${amt.toFixed(2)} deposited successfully!`);
      setAmount("");
      setMode(null);
      router.refresh();
    }
    setPayLoading(false);
  }

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) { toast.error("Enter a valid amount"); return; }
    if (amt > balance) { toast.error("Insufficient balance"); return; }
    setLoading(true);
    const res = await fetch("/api/wallet/withdraw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amt }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Withdrawal failed");
    } else {
      toast.success(`$${amt.toFixed(2)} withdrawn!`);
      setAmount("");
      setMode(null);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => setMode(mode === "deposit" ? null : "deposit")}
          className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
        >
          <ArrowDownLeft className="w-4 h-4" /> Add Funds
        </button>
        <button
          onClick={() => setMode(mode === "withdraw" ? null : "withdraw")}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors border border-white/20"
        >
          <ArrowUpRight className="w-4 h-4" /> Withdraw
        </button>
      </div>

      {mode === "deposit" && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center bg-white/10 border border-white/20 rounded-xl overflow-hidden">
            <span className="px-3 text-amber-200 font-medium">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min={0.01}
              step={0.01}
              autoFocus
              className="flex-1 bg-transparent text-white placeholder:text-amber-300/40 py-2.5 pr-3 text-sm focus:outline-none"
            />
          </div>

          {/* Pay button */}
          <button
            type="button"
            disabled={payLoading || !amount || Number(amount) <= 0}
            onClick={handlePayment}
            className="w-full flex items-center justify-center gap-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-white/10 text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {payLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <CreditCard className="w-5 h-5" />
                <span className="text-sm font-semibold">Pay with Paystack</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => { setMode(null); setAmount(""); }}
            className="w-full text-amber-200/70 hover:text-amber-200 text-xs font-medium py-1 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {mode === "withdraw" && (
        <form onSubmit={handleWithdraw} className="mt-4 flex items-center gap-2">
          <div className="flex items-center bg-white/10 border border-white/20 rounded-xl overflow-hidden flex-1">
            <span className="px-3 text-amber-200 font-medium">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min={0.01}
              max={balance}
              step={0.01}
              required
              autoFocus
              className="flex-1 bg-transparent text-white placeholder:text-amber-300/40 py-2.5 pr-3 text-sm focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-white text-black font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-zinc-100 transition-colors flex items-center gap-2 shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Withdraw
          </button>
          <button
            type="button"
            onClick={() => { setMode(null); setAmount(""); }}
            className="text-amber-200/70 hover:text-white text-sm font-medium px-2"
          >
            Cancel
          </button>
    </form>
  )}

  <MockPaymentModal
    isOpen={showMock}
    onClose={() => setShowMock(false)}
    amount={Number(amount)}
    email={user?.email || ""}
    onSuccess={(ref) => {
      setShowMock(false);
      setPayLoading(true);
      processDeposit(Number(amount), ref);
    }}
  />
</div>
  );
}
