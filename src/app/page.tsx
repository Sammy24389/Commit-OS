// Refresh
import Link from "next/link";
import { Zap, Target, Users, TrendingUp, CheckCircle, Smartphone, Globe, Mail, Twitter, Github, ArrowRight } from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import { createClient } from "@/lib/supabase/server";

interface FooterSettings {
  tagline: string; copyright: string; badge: string;
  twitter_url: string; github_url: string; email_url: string;
}

export default async function HomePage() {
  const supabase = await createClient();
  let rows;
  try {
    const res = await supabase.from("site_settings").select("key, value").in("key", ["hero_slides", "footer"]);
    rows = res.data;
  } catch (err: any) {
    console.error("HomePage fetch error:", err);
    throw err;
  }
  const map = Object.fromEntries((rows ?? []).map((r) => [r.key, r.value]));

  const slides = (map.hero_slides ?? []) as Parameters<typeof HeroSlider>[0]["slides"];
  const footer: FooterSettings = map.footer ?? {
    tagline: "Financial accountability for people who mean business. Make your goals non-negotiable.",
    copyright: "© 2026 Commit-OS. All rights reserved.",
    badge: "Built for people who keep their word.",
    twitter_url: "#", github_url: "#", email_url: "#",
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800/60 bg-[#0a0a0f]/90 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-black" fill="currentColor" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">Commit-OS</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
            <a href="#how" className="hover:text-white transition-colors">How it works</a>
            <a href="#use-cases" className="hover:text-white transition-colors">Use cases</a>
            <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="text-zinc-400 hover:text-white text-sm transition-colors hidden sm:block">Sign in</Link>
            <Link href="/signup" className="bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold px-4 py-2 rounded-lg transition-colors">Get started</Link>
          </div>
        </div>
      </nav>

      <div className="h-14" />
      <HeroSlider slides={slides} />

      {/* How it works */}
      <section id="how" className="px-4 sm:px-6 py-24 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">Simple Process</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-3 mb-4">How Commit-OS works</h2>
            <p className="text-zinc-400 max-w-xl mx-auto">Three steps to total accountability</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-10 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
            {[
              { step: "01", icon: Target,     title: "Create a Program",       desc: "Define your goal, set your check-in frequency, choose a penalty amount, and decide where the money goes when you fail.", color: "amber" },
              { step: "02", icon: Users,      title: "Invite Partners",        desc: "Go solo or add accountability partners. Group programs pool penalties among all members for maximum motivation.", color: "sky" },
              { step: "03", icon: TrendingUp, title: "Check In or Pay Up",     desc: "Hit your check-ins and build streaks. Miss one and your penalty fires automatically. No excuses, just results.", color: "amber" },
            ].map(({ step, icon: Icon, title, desc, color }) => (
              <div key={step} className="relative bg-[#111118] border border-zinc-800 rounded-2xl p-7 hover:border-zinc-700 transition-colors">
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color==="amber"?"bg-amber-500/15 border border-amber-500/30":"bg-sky-500/15 border border-sky-500/30"}`}>
                    <Icon className={`w-6 h-6 ${color==="amber"?"text-amber-400":"text-sky-400"}`} />
                  </div>
                  <span className="text-zinc-600 font-mono text-3xl font-bold leading-none mt-1">{step}</span>
                </div>
                <h3 className="font-bold text-lg text-white mb-2">{title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section id="use-cases" className="px-4 sm:px-6 py-20 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">Use Cases</span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-3 mb-4">Built for every commitment</h2>
            <p className="text-zinc-400 max-w-xl mx-auto">Whatever you want to stay accountable for, Commit-OS can track it.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Church Attendance", emoji: "⛪" },{ label: "Coding Practice", emoji: "💻" },
              { label: "Study Sessions", emoji: "📚" },{ label: "Gym & Fitness", emoji: "💪" },
              { label: "Dieting", emoji: "🥗" },{ label: "Financial Goals", emoji: "💰" },
              { label: "Reading Habit", emoji: "📖" },{ label: "Sleep Schedule", emoji: "😴" },
              { label: "Meditation", emoji: "🧘" },{ label: "Language Learning", emoji: "🌍" },
              { label: "Side Projects", emoji: "🚀" },{ label: "Sobriety", emoji: "🌱" },
            ].map(({ label, emoji }) => (
              <div key={label} className="bg-[#111118] border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 flex flex-col items-center gap-2 text-center transition-colors">
                <span className="text-2xl">{emoji}</span>
                <span className="text-zinc-300 text-xs font-medium leading-tight">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 py-20 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-amber-950/40 via-zinc-900/40 to-amber-950/40 border border-amber-800/20 rounded-3xl p-10 sm:p-14 text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center"><Globe className="w-6 h-6 text-zinc-400" /></div>
              <span className="text-3xl font-bold text-zinc-600">+</span>
              <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center"><Smartphone className="w-6 h-6 text-zinc-400" /></div>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Web & Mobile ready</h2>
            <p className="text-zinc-400 text-lg max-w-xl mx-auto mb-8">
              Fully responsive design that feels native on any device. Check in from your phone, manage programs on your laptop — everything stays in sync.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/signup" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-7 py-3.5 rounded-xl transition-colors shadow-lg shadow-amber-500/20">
                Get started free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/pricing" className="inline-flex items-center gap-2 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium px-7 py-3.5 rounded-xl transition-colors">
                View pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 sm:px-6 py-16 border-t border-zinc-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "94%", label: "Check-in completion rate" },
              { value: "$0", label: "Platform fee on penalties" },
              { value: "24/7", label: "Automated enforcement" },
              { value: "∞", label: "Goal types supported" },
            ].map(({ value, label }) => (
              <div key={label} className="py-6">
                <div className="text-4xl font-extrabold text-amber-400 mb-2">{value}</div>
                <div className="text-zinc-500 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 bg-[#0d0d0f]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-black" />
                </div>
                <span className="font-extrabold text-white">Commit-OS</span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed mb-4">{footer.tagline}</p>
              <div className="flex items-center gap-3">
                <a href={footer.twitter_url} className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors"><Twitter className="w-4 h-4 text-zinc-400" /></a>
                <a href={footer.github_url} className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors"><Github className="w-4 h-4 text-zinc-400" /></a>
                <a href={footer.email_url} className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center transition-colors"><Mail className="w-4 h-4 text-zinc-400" /></a>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm text-zinc-500">
                <li><a href="#how" className="hover:text-white transition-colors">How it works</a></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/signup" className="hover:text-white transition-colors">Get started</Link></li>
                <li><a href="#use-cases" className="hover:text-white transition-colors">Use cases</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-4">Account</h4>
              <ul className="space-y-2.5 text-sm text-zinc-500">
                <li><Link href="/login" className="hover:text-white transition-colors">Sign in</Link></li>
                <li><Link href="/signup" className="hover:text-white transition-colors">Create account</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Upgrade plan</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Refund Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="py-6 border-t border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-zinc-600 text-sm">{footer.copyright}</p>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-amber-500" />
              <span className="text-zinc-500 text-sm">{footer.badge}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
