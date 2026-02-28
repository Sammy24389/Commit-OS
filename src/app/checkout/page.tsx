"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Zap, CheckCircle, Loader2, CreditCard, ArrowLeft } from "lucide-react";
import Link from "next/link";
import MockPaymentModal from "@/components/MockPaymentModal";

// Set to true to use mock payments for testing and investor views
const MOCK_PAYMENTS = true;

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("plan");
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [showMock, setShowMock] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!planId) {
        router.push("/pricing");
        return;
      }

      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/login?next=/checkout?plan=" + planId);
        return;
      }
      setUser(authUser);

      const { data: plansRow } = await supabase.from("site_settings").select("value").eq("key", "pricing_plans").maybeSingle();
      const plans = (plansRow?.value as any[]) || [];
      const foundPlan = plans.find((p: any) => p.id === planId);
      
      if (!foundPlan) {
        router.push("/pricing");
        return;
      }

      setPlan(foundPlan);
      setLoading(false);
    }
    fetchData();
  }, [planId, router, supabase]);

  async function handlePayment() {
    if (!plan || !user) return;

    // If plan is free, skip payment
    if (plan.price === 0) {
      setPayLoading(true);
      await processSubscription();
      return;
    }

    if (MOCK_PAYMENTS) {
      setShowMock(true);
      return;
    }

    setPayLoading(true);

    try {
      const PaystackPop = (await import("@paystack/inline-js")).default;
      const paystack = new (PaystackPop as any)();
      const amountInNGN = Math.round(plan.price * 1600 * 100); // 1600 NGN per $1, in kobo

      paystack.newTransaction({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
        email: user.email || "",
        amount: amountInNGN,
        currency: "NGN",
        onSuccess: (transaction: any) => {
          toast.success("Payment successful!");
          processSubscription(transaction.reference);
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

  async function processSubscription(reference?: string) {
    const res = await fetch("/api/subscriptions/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan_id: planId, reference }),
    });
    
    if (res.ok) {
      toast.success(`Subscription updated to ${plan.name}!`);
      router.push("/dashboard");
    } else {
      const data = await res.json();
      toast.error(data.error || "Subscription update failed");
      setPayLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-black" fill="currentColor" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">Commit-OS</span>
          </Link>
          <Link href="/pricing" className="text-zinc-400 hover:text-white text-sm transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>
      </nav>

      <div className="px-6 py-12 max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Secure Checkout</h1>
          <p className="text-zinc-400 mt-1">Activate your {plan.name} subscription.</p>
        </div>

        <div className="bg-[#111118] border border-zinc-800 rounded-2xl overflow-hidden mb-8">
          <div className="p-6 border-b border-zinc-800 bg-zinc-900/20">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">{plan.name} Plan</h2>
                <p className="text-zinc-500 text-sm mt-1">Monthly Subscription</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-amber-500">${plan.price}</p>
                <p className="text-zinc-500 text-xs">/month</p>
              </div>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Plan Highlights</h3>
            <ul className="space-y-3">
              {plan.features.slice(0, 4).map((f: string) => (
                <li key={f} className="flex items-center gap-3 text-sm text-zinc-300">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={handlePayment}
            disabled={payLoading}
            className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold transition-all ${
              plan.price === 0 
                ? "bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/10" 
                : "bg-white hover:bg-zinc-100 text-black"
            }`}
          >
            {payLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : plan.price === 0 ? (
              "Activate Free Plan"
            ) : (
              <>
                <CreditCard className="w-5 h-5" />
                Pay with Paystack
              </>
            )}
          </button>
          
          {plan.price > 0 && (
            <p className="text-center text-zinc-500 text-xs mt-4">
              Secure payments powered by Paystack.
            </p>
          )}
        </div>
      </div>

      <MockPaymentModal
        isOpen={showMock}
        onClose={() => setShowMock(false)}
        amount={plan.price}
        email={user?.email || ""}
        onSuccess={(ref) => {
          setShowMock(false);
          setPayLoading(true);
          processSubscription(ref);
        }}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
