"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Flame, Target, AlertCircle, Trophy, User } from "lucide-react";

export default function ActivityFeed({ programId }: { programId?: string }) {
  const supabase = createClient();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      let query = supabase
        .from("activity_logs")
        .select("*, profiles(full_name)")
        .order("created_at", { ascending: false })
        .limit(20);
      
      if (programId) {
        query = query.eq("program_id", programId);
      }

      const { data } = await query;
      setActivities(data ?? []);
      setLoading(false);
    }
    load();
  }, [programId, supabase]);

  const getIcon = (type: string) => {
    switch (type) {
      case "milestone": return <Trophy className="w-4 h-4 text-amber-500" />;
      case "checkin": return <Flame className="w-4 h-4 text-orange-500" />;
      case "penalty": return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <Target className="w-4 h-4 text-zinc-500" />;
    }
  };

  if (loading) return <div className="animate-pulse space-y-4 pt-4">
    {[1, 2, 3].map(i => <div key={i} className="h-12 bg-zinc-900 rounded-xl" />)}
  </div>;

  return (
    <div className="space-y-4">
      {activities.length === 0 ? (
        <p className="text-zinc-600 text-xs italic py-10 text-center">No recent activity</p>
      ) : (
        activities.map((a) => (
          <div key={a.id} className="flex items-start gap-3 bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-3">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
              {getIcon(a.activity_type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-zinc-300">
                <span className="font-bold text-white">{a.profiles?.full_name || "Someone"}</span> {a.description.replace(/".*"/, "")}
              </p>
              <p className="text-[10px] text-zinc-600 mt-1">{new Date(a.created_at).toLocaleString()}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
