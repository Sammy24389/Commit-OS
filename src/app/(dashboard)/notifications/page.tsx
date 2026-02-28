import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Bell, CheckCircle } from "lucide-react";
import MarkAllReadButton from "@/components/MarkAllReadButton";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const typeColor = (type: string) => {
    if (type === "penalty_executed" || type === "missed_checkin") return "text-red-400 bg-red-900/30 border-red-800/50";
    if (type === "penalty_received") return "text-green-400 bg-green-900/30 border-green-800/50";
    if (type === "checkin_reminder") return "text-yellow-400 bg-yellow-900/30 border-yellow-800/50";
    if (type === "program_invite" || type === "program_started") return "text-amber-400 bg-amber-900/30 border-amber-800/50";
    return "text-zinc-400 bg-zinc-800/30 border-zinc-700/50";
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-zinc-400 mt-1">{notifications?.filter((n) => !n.read).length ?? 0} unread</p>
        </div>
        <MarkAllReadButton userId={user.id} />
      </div>

      {notifications && notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className={`bg-[#111118] border rounded-xl p-4 transition-opacity ${n.read ? "border-zinc-800/50 opacity-60" : "border-zinc-700"}`}>
              <div className="flex items-start gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium mt-0.5 shrink-0 ${typeColor(n.type)}`}>
                  {n.type.replace(/_/g, " ")}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{n.title}</p>
                  <p className="text-zinc-400 text-sm mt-0.5">{n.message}</p>
                  <p className="text-zinc-600 text-xs mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
                {n.read && <CheckCircle className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#111118] border border-zinc-800 rounded-2xl p-16 text-center">
          <Bell className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-white font-medium mb-1">All caught up</p>
          <p className="text-zinc-500 text-sm">No notifications yet.</p>
        </div>
      )}
    </div>
  );
}
