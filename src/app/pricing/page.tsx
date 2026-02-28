import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { CheckCircle, Shield, Users, Zap, ArrowRight, Target } from "lucide-react";

interface Plan {
  id: string; name: string; price: number;
  description: string; features: string[]; cta: string; highlight: boolean;
}

const PLAN_ICONS: Record<string, React.ElementType> = { single: Target, duo: Users, group: Zap };

export default async function PricingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let data;
  try {
    data = await Promise.all([
      user
        ? supabase.from("user_subscriptions").select("plan_id, status").eq("user_id", user.id).eq("status", "active").maybeSingle()
        : Promise.resolve({ data: null }),
      supabase.from("site_settings").select("value").eq("key", "pricing_plans").maybeSingle(),
    ]);
  } catch (err: any) {
    console.error("PricingPage fetch error:", err);
    throw err;
  }

  const [{ data: subData }, { data: settingsRow }] = data;

  const plans: Plan[] = (settingsRow?.value as Plan[]) ?? [];
  const currentSub = subData;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-black" fill="currentColor" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-white">Commit-OS</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link href="/dashboard" className="bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold px-4 py-2 rounded-lg transition-colors">Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="text-zinc-400 hover:text-white text-sm transition-colors">Sign in</Link>
                <Link href="/signup" className="bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold px-4 py-2 rounded-lg transition-colors">Get started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="px-4 sm:px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">Pricing</span>
            <h1 className="text-4xl font-bold mt-3 mb-4">Simple, transparent pricing</h1>
            <p className="text-zinc-400 text-lg max-w-xl mx-auto">Start free. Upgrade when you need more accountability.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isActive = currentSub?.plan_id === plan.id;
              const Icon = PLAN_ICONS[plan.id] ?? Zap;
              return (
                <div key={plan.id} className={`relative rounded-2xl p-6 border flex flex-col ${
                  plan.highlight ? "bg-gradient-to-b from-amber-500 to-orange-500 border-amber-400" : "bg-[#111118] border-zinc-800"}`}>
                  {plan.highlight && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="bg-black text-amber-400 text-xs font-bold px-3 py-1.5 rounded-full border border-amber-500/40">Most Popular</span>
                    </div>
                  )}
                  <div className="mb-5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${plan.highlight ? "bg-black/20" : "bg-amber-500/10 border border-amber-500/20"}`}>
                      <Icon className={`w-5 h-5 ${plan.highlight ? "text-black" : "text-amber-400"}`} />
                    </div>
                    <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                    <p className={`text-sm mt-1 leading-relaxed ${plan.highlight ? "text-orange-100" : "text-zinc-400"}`}>{plan.description}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-white">${plan.price}</span>
                      {plan.price > 0 && <span className={`text-sm ${plan.highlight ? "text-orange-100" : "text-zinc-400"}`}>/mo</span>}
                    </div>
                    {plan.price === 0 && <span className={`text-sm ${plan.highlight ? "text-orange-100" : "text-zinc-400"}`}>Free forever</span>}
                  </div>

                  <ul className="space-y-2.5 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <CheckCircle className={`w-4 h-4 shrink-0 mt-0.5 ${plan.highlight ? "text-black" : "text-amber-400"}`} />
                        <span className={`text-sm ${plan.highlight ? "text-black font-medium" : "text-zinc-300"}`}>{f}</span>
                      </li>
                    ))}
                  </ul>

                    {isActive ? (
                      <div className={`w-full py-3 rounded-xl text-center text-sm font-bold ${plan.highlight ? "bg-black/20 text-white" : "bg-green-900/40 text-green-400 border border-green-800/40"}`}>
                        ✓ Current Plan
                      </div>
                    ) : (
                      <Link href={user ? `/checkout?plan=${plan.id}` : "/signup"}
                        className={`w-full py-3 rounded-xl text-center text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
                          plan.highlight ? "bg-black text-amber-400 hover:bg-zinc-900" : "bg-amber-500 hover:bg-amber-400 text-black"}`}>
                        {plan.cta} <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 bg-[#111118] border border-zinc-800 rounded-2xl p-8">
            <h3 className="text-lg font-semibold text-white mb-6 text-center">All plans include</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["Financial accountability","Penalty automation","Check-in tracking","Wallet management","Streak tracking","Notification system","Google Pay support","SSL encryption"].map((f) => (
                <div key={f} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-zinc-300 text-sm">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
