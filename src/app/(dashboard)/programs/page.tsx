import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Target, Calendar, Users, DollarSign, ArrowRight } from "lucide-react";

export default async function ProgramsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: programs } = await supabase
    .from("programs")
    .select("*, program_participants!inner(user_id, role, total_checkins, current_streak)")
    .eq("program_participants.user_id", user.id)
    .order("created_at", { ascending: false });

  const statusColor = (s: string) => {
    if (s === "active") return "bg-green-900/50 text-green-400 border-green-800/50";
    if (s === "pending") return "bg-yellow-900/50 text-yellow-400 border-yellow-800/50";
    if (s === "completed") return "bg-sky-900/50 text-sky-400 border-sky-800/50";
    return "bg-zinc-800 text-zinc-400 border-zinc-700";
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Programs</h1>
          <p className="text-zinc-400 mt-1">Manage your accountability programs.</p>
        </div>
        <Link href="/programs/new" className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2.5 rounded-xl transition-colors text-sm">
          <Plus className="w-4 h-4" /> New Program
        </Link>
      </div>

      {programs && programs.length > 0 ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {programs.map((program) => {
            const myPart = (program.program_participants as any[])?.[0];
            return (
              <Link key={program.id} href={`/programs/${program.id}`} className="block bg-[#111118] border border-zinc-800 rounded-2xl p-5 hover:border-amber-500/40 transition-colors group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{program.name}</p>
                    <p className="text-zinc-500 text-xs mt-0.5 capitalize">{program.program_type}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ml-2 ${statusColor(program.status)}`}>{program.status}</span>
                </div>
                {program.description && (
                  <p className="text-zinc-400 text-sm mb-4 line-clamp-2">{program.description}</p>
                )}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="capitalize">{program.checkin_frequency}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>${program.penalty_amount} penalty</span>
                  </div>
                  {myPart && (
                    <>
                      <div className="flex items-center gap-2 text-zinc-400 text-xs">
                        <Target className="w-3.5 h-3.5" />
                        <span>{myPart.total_checkins} check-ins</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-400 text-xs">
                        <Users className="w-3.5 h-3.5" />
                        <span>Streak: {myPart.current_streak}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex items-center justify-end text-amber-500 group-hover:text-amber-400 transition-colors">
                  <span className="text-xs font-medium">View details</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center bg-[#111118] border border-zinc-800 rounded-2xl p-16 text-center">
          <Target className="w-14 h-14 text-zinc-700 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No programs yet</h3>
          <p className="text-zinc-400 text-sm mb-6 max-w-xs">Create your first accountability program and start committing to your goals.</p>
          <Link href="/programs/new" className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-2.5 rounded-xl transition-colors text-sm">
            <Plus className="w-4 h-4" /> Create Program
          </Link>
        </div>
      )}
    </div>
  );
}
