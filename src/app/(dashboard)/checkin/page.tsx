"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { CheckCircle, Loader2, FileText, Lock, CreditCard, AlertCircle, Camera, Upload, X } from "lucide-react";
import Link from "next/link";
import MockPaymentModal from "@/components/MockPaymentModal";

// Set to true to use mock payments for testing and investor views
const MOCK_PAYMENTS = true;

function CheckInForm() {
  const searchParams = useSearchParams();
  const programId = searchParams.get("program");
  const supabase = createClient();
  const [programs, setPrograms] = useState<any[]>([]);
  const [selectedProgram, setSelectedProgram] = useState(programId ?? "");
  const [proofText, setProofText] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [showMock, setShowMock] = useState(false);

    const selectedProg = programs.find((p) => p.id === selectedProgram);
    const participantData = selectedProg?.program_participants?.[0];
    const isLocked = participantData?.is_locked;
    const unpaidBalance = participantData?.unpaid_penalty_balance ?? 0;

      async function handleUnlock() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { toast.error("Not authenticated"); return; }

        if (MOCK_PAYMENTS) {
          setShowMock(true);
          return;
        }

        setLoading(true);

        const PaystackPop = (await import("@paystack/inline-js")).default;
        const paystack = new (PaystackPop as any)();
        const amountInNGN = Math.round(unpaidBalance * 1600 * 100); // 1600 NGN per $1, in kobo

        paystack.newTransaction({
          key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
          email: user.email!,
          amount: amountInNGN,
          currency: "NGN",
          onSuccess: async (transaction: any) => {
            await processUnlock(transaction.reference);
          },
          onCancel: () => {
            toast.error("Payment cancelled");
            setLoading(false);
          },
        });
      }


    async function processUnlock(reference?: string) {
      setLoading(true);
      const res = await fetch("/api/programs/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId: selectedProgram,
          reference: reference,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Program unlocked! You can now check in.");
        // Refresh programs
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase
            .from("programs")
            .select("*, program_participants!inner(user_id, is_locked, unpaid_penalty_balance)")
            .eq("program_participants.user_id", user.id)
            .eq("status", "active");
          setPrograms(data ?? []);
        }
      } else {
        toast.error(result.error || "Unlock failed");
      }
      setLoading(false);
    }

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("programs")
        .select("*, program_participants!inner(user_id, is_locked, unpaid_penalty_balance)")
        .eq("program_participants.user_id", user.id)
        .eq("status", "active");
      setPrograms(data ?? []);
    setLoadingPrograms(false);
  }
  load();
}, [supabase]);

async function handleCheckin(e: React.FormEvent) {

    e.preventDefault();
    if (!selectedProgram) { toast.error("Please select a program"); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Not authenticated"); setLoading(false); return; }
    const now = new Date();
    const program = programs.find((p) => p.id === selectedProgram);
    if (!program) { toast.error("Program not found"); setLoading(false); return; }

    let periodStart = new Date(now);
    let periodEnd = new Date(now);
    if (program.checkin_frequency === "daily") {
      periodStart.setHours(0,0,0,0);
      periodEnd.setHours(23,59,59,999);
    } else if (program.checkin_frequency === "weekly") {
      const day = now.getDay();
      periodStart.setDate(now.getDate() - day);
      periodStart.setHours(0,0,0,0);
      periodEnd.setDate(periodStart.getDate() + 6);
      periodEnd.setHours(23,59,59,999);
    } else {
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const { data: existing } = await supabase
      .from("checkins")
      .select("id")
      .eq("program_id", selectedProgram)
      .eq("user_id", user.id)
      .eq("status", "submitted")
      .gte("period_start", periodStart.toISOString())
      .single();

    if (existing) { toast.error("Already checked in for this period!"); setLoading(false); return; }

    let proofUrl = null;
    if (proofFile) {
      setUploading(true);
      const fileExt = proofFile.name.split(".").pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("proofs")
        .upload(fileName, proofFile);
      
      if (uploadError) {
        toast.error("File upload failed: " + uploadError.message);
        setUploading(false);
        setLoading(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from("proofs").getPublicUrl(fileName);
      proofUrl = publicUrl;
      setUploading(false);
    }

    const { error } = await supabase.from("checkins").insert({
      program_id: selectedProgram,
      user_id: user.id,
      period_start: periodStart.toISOString(),
      period_end: periodEnd.toISOString(),
      submitted_at: now.toISOString(),
      status: "submitted",
      proof_text: proofText || null,
      proof_url: proofUrl || null,
    });

    if (error) { toast.error(error.message); } else {
      // Update participant checkin count and streak
      const { data: part } = await supabase
        .from("program_participants")
        .select("total_checkins, current_streak, longest_streak")
        .eq("program_id", selectedProgram)
        .eq("user_id", user.id)
        .single();
      if (part) {
        const newStreak = (part.current_streak ?? 0) + 1;
          await supabase.from("program_participants").update({
            total_checkins: (part.total_checkins ?? 0) + 1,
            current_streak: newStreak,
            longest_streak: Math.max(part.longest_streak ?? 0, newStreak),
          }).eq("program_id", selectedProgram).eq("user_id", user.id);

          // Update Trust Score (Reward)
          const { data: profile } = await supabase.from("profiles").select("trust_score").eq("id", user.id).single();
          if (profile) {
            const newScore = Math.min(100, (Number(profile.trust_score) || 100) + 0.5);
            await supabase.from("profiles").update({ trust_score: newScore }).eq("id", user.id);
          }

          // Add to Activity Log
          await supabase.from("activity_logs").insert({
            user_id: user.id,
            program_id: selectedProgram,
            activity_type: "checkin",
            description: `Completed check-in for "${program.name}"`,
            metadata: { streak: newStreak }
          });

          // Streak Milestones
          if (newStreak % 7 === 0) {
            await supabase.from("activity_logs").insert({
              user_id: user.id,
              program_id: selectedProgram,
              activity_type: "milestone",
              description: `Reached a ${newStreak}-day streak in "${program.name}"! 🔥`,
              metadata: { milestone: newStreak }
            });
          }
        }

      toast.success("Checked in! Keep up the streak!");
      setProofText("");
    }
    setLoading(false);
  }

  if (loadingPrograms) return <div className="flex items-center justify-center min-h-64"><Loader2 className="w-6 h-6 animate-spin text-zinc-500" /></div>;

  return (
    <div className="p-6 lg:p-8 max-w-lg">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Check In</h1>
        <p className="text-zinc-400 mt-1">Submit your proof of commitment.</p>
      </div>
        {programs.length === 0 ? (
          <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-12 text-center">
            <CheckCircle className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <p className="text-white font-medium mb-2">No active programs</p>
            <p className="text-zinc-400 text-sm mb-6">Create or join a program to start checking in.</p>
              <Link href="/programs/new" className="inline-block bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold px-6 py-2.5 rounded-xl transition-colors">Create Program</Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 space-y-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Select Program</label>
                <select value={selectedProgram} onChange={(e) => setSelectedProgram(e.target.value)} required
                    className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors">
                    <option value="">Choose a program...</option>
                  {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {selectedProgram && (
                isLocked ? (
                  <div className="pt-2 space-y-4">
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 text-center">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-6 h-6 text-amber-500" />
                      </div>
                      <h3 className="text-white font-bold text-lg mb-2">Program Locked</h3>
                      <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
                        You missed your last check-in for <strong>{selectedProg?.name}</strong>. 
                        Pay the penalty to unlock this program and resume your streak.
                      </p>
                      <button
                        onClick={handleUnlock}
                        disabled={loading}
                        className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
                        Pay $1.00 to Unlock
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleCheckin} className="space-y-4 pt-2">
                    <div>
                      <label className="block text-sm text-zinc-400 mb-2">
                        <span className="flex items-center gap-2"><Camera className="w-4 h-4" /> Photo / Video Proof</span>
                      </label>
                      {!proofFile ? (
                        <div className="relative border-2 border-dashed border-zinc-800 rounded-2xl p-8 text-center hover:border-amber-500/50 transition-colors group cursor-pointer">
                          <input
                            type="file"
                            accept="image/*,video/*"
                            onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <Upload className="w-8 h-8 text-zinc-600 mx-auto mb-2 group-hover:text-amber-500 transition-colors" />
                          <p className="text-sm text-zinc-500">Tap to upload proof</p>
                          <p className="text-[10px] text-zinc-600 mt-1">Image or short video clip</p>
                        </div>
                      ) : (
                        <div className="relative bg-zinc-900 border border-zinc-700 rounded-xl p-3 flex items-center gap-3">
                          <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center text-amber-500">
                            {proofFile.type.startsWith("image") ? "🖼️" : "🎥"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-white font-medium truncate">{proofFile.name}</p>
                            <p className="text-[10px] text-zinc-500">{(proofFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setProofFile(null)}
                            className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-400 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm text-zinc-400 mb-2">
                        <span className="flex items-center gap-2"><FileText className="w-4 h-4" /> Note (optional)</span>
                      </label>

                    <textarea value={proofText} onChange={(e) => setProofText(e.target.value)} rows={3}
                      placeholder="Describe what you did, add a note, or paste a link..."
                        className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors resize-none" />
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-base">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                    Submit Check-in
                  </button>
                  </form>
                )
              )}
            </div>
          </div>
        )}
        <MockPaymentModal
        isOpen={showMock}
        onClose={() => setShowMock(false)}
        amount={unpaidBalance}
        email={""} // We could fetch user email if needed, but it's mock
        onSuccess={(ref) => {
          setShowMock(false);
          processUnlock(ref);
        }}
      />
    </div>
  );
}

export default function CheckInPage() {
  return (
    <Suspense fallback={<div className="p-8 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-zinc-500" /></div>}>
      <CheckInForm />
    </Suspense>
  );
}
