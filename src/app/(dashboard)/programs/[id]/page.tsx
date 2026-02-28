import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, DollarSign, Users, Target, CheckCircle, XCircle, Clock } from "lucide-react";
import ProgramActions from "@/components/ProgramActions";
import Chat from "@/components/Chat";

export default async function ProgramDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: program } = await supabase.from("programs").select("*").eq("id", id).single();
  if (!program) notFound();

  const [{ data: participants }, { data: checkins }] = await Promise.all([
    supabase.from("program_participants").select("*, profiles(full_name, email)").eq("program_id", id).eq("status", "active"),
    supabase.from("checkins").select("*").eq("program_id", id).eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
  ]);

  const myParticipant = participants?.find((p) => p.user_id === user.id);
  const isCreator = program.creator_id === user.id;

  const statusColor = (s: string) => {
    if (s === "active") return "bg-green-900/50 text-green-400 border border-green-800/50";
    if (s === "pending") return "bg-yellow-900/50 text-yellow-400 border border-yellow-800/50";
    if (s === "completed") return "bg-sky-900/50 text-sky-400 border border-sky-800/50";
    return "bg-zinc-800 text-zinc-400 border border-zinc-700";
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <Link href="/programs" className="flex items-center gap-2 text-zinc-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Programs
      </Link>
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h1 className="text-2xl font-bold text-white">{program.name}</h1>
            <span className={`text-xs px-2.5 py-1 rounded-full ${statusColor(program.status)}`}>{program.status}</span>
          </div>
          {program.description && <p className="text-zinc-400 text-sm">{program.description}</p>}
        </div>
        <ProgramActions programId={program.id} isCreator={isCreator} status={program.status} inviteCode={program.invite_code} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Check-ins", value: myParticipant?.total_checkins ?? 0, icon: Target },
          { label: "Streak", value: myParticipant?.current_streak ?? 0, icon: CheckCircle },
          { label: "Defaults", value: myParticipant?.total_defaults ?? 0, icon: XCircle },
          { label: "Penalty/miss", value: `$${program.penalty_amount}`, icon: DollarSign },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-[#111118] border border-zinc-800 rounded-xl p-4 text-center">
            <Icon className="w-5 h-5 text-zinc-500 mx-auto mb-2" />
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-zinc-500 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-4">Program Details</h2>
          <div className="space-y-3">
            {[
              { icon: Calendar, label: "Frequency", value: program.checkin_frequency },
              { icon: Calendar, label: "Starts", value: new Date(program.start_date).toLocaleDateString() },
              { icon: Calendar, label: "Ends", value: new Date(program.end_date).toLocaleDateString() },
              { icon: DollarSign, label: "Penalty Model", value: program.penalty_model === "daily_fine" ? "Daily Fine" : "Lump Sum" },
              { icon: Users, label: "Penalty Receiver", value: program.penalty_receiver === "group_pool" ? "Group Pool" : program.penalty_receiver },
              { icon: Users, label: "Max Participants", value: program.max_participants },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400 text-sm"><Icon className="w-4 h-4" />{label}</div>
                <span className="text-white text-sm font-medium capitalize">{value}</span>
              </div>
            ))}
          </div>
          {program.invite_code && (
            <div className="mt-6 pt-4 border-t border-zinc-800">
              <p className="text-zinc-400 text-xs mb-2">Invite Code — share with your partners</p>
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3">
                <code className="text-amber-400 font-mono font-bold text-xl tracking-widest flex-1">{program.invite_code}</code>
              </div>
            </div>
          )}
        </div>

          <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6">
            <h2 className="font-semibold text-white mb-4">Participants ({participants?.length ?? 0})</h2>
            <div className="space-y-3">
              {participants?.map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                    <span className="text-amber-400 text-xs font-medium">{((p as any).profiles?.full_name ?? "?")[0]?.toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{(p as any).profiles?.full_name ?? "Unknown"}</p>
                    <p className="text-zinc-500 text-xs capitalize">{p.role} · {p.total_checkins} check-ins · streak {p.current_streak}</p>
                  </div>
                  {p.user_id === user.id && <span className="text-xs text-amber-400 font-medium">You</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <Chat programId={program.id} userId={user.id} />
          </div>


        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Check-in History</h2>
            {program.status === "active" && (
              <Link href={`/checkin?program=${program.id}`} className="bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold px-4 py-2 rounded-xl transition-colors">
                Check In Now
              </Link>
            )}
          </div>
          {checkins && checkins.length > 0 ? (
            <div className="space-y-2">
              {checkins.map((c) => (
                <div key={c.id} className="flex items-center gap-3 bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3">
                  {c.status === "submitted" ? <CheckCircle className="w-4 h-4 text-green-400 shrink-0" /> : c.status === "defaulted" ? <XCircle className="w-4 h-4 text-red-400 shrink-0" /> : <Clock className="w-4 h-4 text-yellow-400 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{new Date(c.period_start).toLocaleDateString()} – {new Date(c.period_end).toLocaleDateString()}</p>
                    {c.proof_text && <p className="text-xs text-zinc-500 truncate">{c.proof_text}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${c.status === "submitted" ? "bg-green-900/50 text-green-400" : c.status === "defaulted" ? "bg-red-900/50 text-red-400" : "bg-yellow-900/50 text-yellow-400"}`}>{c.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No check-ins yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
