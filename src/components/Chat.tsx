"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { Send, Loader2, User } from "lucide-react";
import { toast } from "sonner";

export default function Chat({ programId, userId }: { programId: string, userId: string }) {
  const supabase = createClient();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadMessages() {
      const { data } = await supabase
        .from("chat_messages")
        .select("*, profiles(full_name, avatar_url)")
        .eq("program_id", programId)
        .order("created_at", { ascending: true });
      setMessages(data ?? []);
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }

    loadMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat:${programId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `program_id=eq.${programId}` },
        async (payload) => {
          const { data: profile } = await supabase.from("profiles").select("full_name, avatar_url").eq("id", payload.new.user_id).single();
          setMessages((prev) => [...prev, { ...payload.new, profiles: profile }]);
          setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [programId, supabase]);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    const { error } = await supabase.from("chat_messages").insert({
      program_id: programId,
      user_id: userId,
      message: newMessage.trim(),
    });

    if (error) {
      toast.error("Failed to send message");
    } else {
      setNewMessage("");
    }
    setSending(false);
  }

  if (loading) return <div className="flex items-center justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" /></div>;

  return (
    <div className="flex flex-col h-[400px] bg-[#111118] border border-zinc-800 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-zinc-800">
        <h3 className="font-semibold text-white text-sm">Program Chat</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-zinc-600 text-xs italic">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.user_id === userId;
            return (
              <div key={m.id} className={`flex items-start gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
                  <span className="text-[10px] text-zinc-400 font-bold">{m.profiles?.full_name?.[0]?.toUpperCase() || <User className="w-3 h-3" />}</span>
                </div>
                <div className={`max-w-[80%] rounded-2xl px-3 py-1.5 text-xs ${isMe ? "bg-amber-500 text-black rounded-tr-none" : "bg-zinc-900 text-white rounded-tl-none border border-zinc-800"}`}>
                  {!isMe && <p className="text-[9px] font-bold text-amber-500/80 mb-0.5">{m.profiles?.full_name || "Unknown"}</p>}
                  <p className="leading-relaxed">{m.message}</p>
                  <p className={`text-[8px] mt-1 ${isMe ? "text-black/60" : "text-zinc-500"}`}>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-3 bg-zinc-900/50 border-t border-zinc-800 flex gap-2">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors"
        />
        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="bg-amber-500 hover:bg-amber-400 text-black p-2 rounded-xl transition-colors disabled:opacity-50 disabled:grayscale"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
