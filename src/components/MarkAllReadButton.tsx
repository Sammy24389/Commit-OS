"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { CheckCheck, Loader2 } from "lucide-react";

export default function MarkAllReadButton({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  async function markAllRead() {
    setLoading(true);
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);
    if (error) {
      toast.error("Failed to mark as read");
    } else {
      toast.success("All notifications marked as read");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <button
      onClick={markAllRead}
      disabled={loading}
      className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 px-3 py-2 rounded-xl transition-colors"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />}
      Mark all read
    </button>
  );
}
