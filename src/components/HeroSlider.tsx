"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export interface SlideData {
  id: number;
  badge: string;
  headline: string;
  headlineAccent: string;
  sub: string;
  cta: string;
  ctaHref: string;
  secondary: string;
  secondaryHref: string;
}

// Static visuals keyed by slide index
const VISUALS = [
  (
    <div className="relative w-full max-w-sm mx-auto">
      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <span className="text-zinc-400 text-xs font-medium uppercase tracking-wider">Daily Gym Streak</span>
          <span className="text-amber-400 text-xs font-bold bg-amber-900/30 px-2 py-0.5 rounded-full border border-amber-800/40">🔥 14 days</span>
        </div>
        <div className="flex items-center gap-2 mb-3">
          {[1,2,3,4,5,6,7].map(d => (
            <div key={d} className={`flex-1 h-8 rounded-md flex items-center justify-center text-xs font-bold ${d <= 5 ? "bg-amber-500 text-black" : "bg-zinc-800 text-zinc-600"}`}>
              {["M","T","W","T","F","S","S"][d-1]}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
          <span className="text-zinc-500 text-xs">Penalty if missed</span>
          <span className="text-red-400 font-bold text-sm">-$25.00</span>
        </div>
      </div>
      <div className="absolute -bottom-3 -right-3 bg-green-500 text-black text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">✓ Checked in!</div>
    </div>
  ),
  (
    <div className="relative w-full max-w-sm mx-auto space-y-2">
      {[
        { name: "Alex M.", streak: "21 days", status: "green", amount: "+$10.00" },
        { name: "Jordan T.", streak: "0 days", status: "red", amount: "-$25.00" },
        { name: "Sam R.", streak: "9 days", status: "green", amount: "+$12.50" },
      ].map((u) => (
        <div key={u.name} className="bg-[#111118] border border-zinc-800 rounded-xl px-4 py-3 flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${u.status === "green" ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400"}`}>
            {u.name[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium">{u.name}</p>
            <p className="text-zinc-500 text-xs">🔥 {u.streak}</p>
          </div>
          <span className={`text-sm font-bold ${u.status === "green" ? "text-green-400" : "text-red-400"}`}>{u.amount}</span>
        </div>
      ))}
    </div>
  ),
  (
    <div className="relative w-full max-w-sm mx-auto">
      <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-white font-semibold text-sm">Today&apos;s Check-ins</span>
          <span className="text-amber-400 text-xs">3 pending</span>
        </div>
        {[
          { label: "Morning Run", time: "8:00 AM", done: true },
          { label: "Coding Practice", time: "12:00 PM", done: true },
          { label: "Evening Study", time: "7:00 PM", done: false },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 py-2.5 border-b border-zinc-800/50 last:border-0">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${item.done ? "bg-amber-500" : "bg-zinc-800 border-2 border-zinc-700"}`}>
              {item.done && <span className="text-black text-xs font-bold">✓</span>}
            </div>
            <p className={`flex-1 text-sm font-medium ${item.done ? "text-zinc-400 line-through" : "text-white"}`}>{item.label}</p>
            <span className="text-zinc-600 text-xs">{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  ),
];

export default function HeroSlider({ slides }: { slides: SlideData[] }) {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
      if (slides.length <= 1) return;
      const timer = setInterval(() => {
        go((c) => (c + 1) % slides.length);
      }, 6000);
      return () => clearInterval(timer);
    }, [slides.length]);

    function go(next: number | ((c: number) => number)) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrent((prev) => (typeof next === "function" ? next(prev) : next));
        setIsAnimating(false);
      }, 200);
    }

  const slide = slides[current];
  if (!slide) return null;

  return (
    <section className="relative overflow-hidden min-h-[92vh] flex items-center bg-gradient-to-br from-[#0a0a0f] via-[#0f0d08] to-[#0a0a0f]">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-3xl bg-amber-500/10 transition-all duration-1000" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 w-full">
        <div className={`grid lg:grid-cols-2 gap-12 lg:gap-16 items-center transition-all duration-300 ${isAnimating ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"}`}>
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-950/60 border border-amber-800/40 rounded-full px-4 py-1.5 text-xs text-amber-400 font-medium mb-6 uppercase tracking-wider">
              {slide.badge}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-4 text-white">
              {slide.headline}{" "}
              <span className="text-amber-400">{slide.headlineAccent}</span>
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed mb-8 max-w-lg">{slide.sub}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={slide.ctaHref}
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-7 py-3.5 rounded-xl text-base transition-colors shadow-lg shadow-amber-500/20">
                {slide.cta} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href={slide.secondaryHref}
                className="inline-flex items-center gap-2 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium px-7 py-3.5 rounded-xl text-base transition-colors">
                {slide.secondary}
              </Link>
            </div>
          </div>
          <div className="hidden lg:block">
            {VISUALS[current % VISUALS.length]}
          </div>
        </div>

        <div className="flex items-center justify-between mt-12 lg:mt-16">
          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button key={i} onClick={() => go(i)}
                className={`rounded-full transition-all duration-300 ${i === current ? "w-8 h-2 bg-amber-500" : "w-2 h-2 bg-zinc-700 hover:bg-zinc-500"}`}
                aria-label={`Slide ${i + 1}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => go((current - 1 + slides.length) % slides.length)}
              className="w-9 h-9 rounded-full border border-zinc-700 hover:border-zinc-500 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => go((current + 1) % slides.length)}
              className="w-9 h-9 rounded-full border border-zinc-700 hover:border-zinc-500 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
