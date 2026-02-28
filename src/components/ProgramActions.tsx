"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Play, Copy, LogIn, Loader2 } from "lucide-react";

interface ProgramActionsProps {
  programId: string;
  isCreator: boolean;
  status: string;
  inviteCode: string | null;
}

export default function ProgramActions({ programId, isCreator, status, inviteCode }: ProgramActionsProps) {
  const router = useRouter();
  const [activating, setActivating] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  async function activate() {
    setActivating(true);
    const res = await fetch(`/api/programs/${programId}/activate`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to activate");
    } else {
      toast.success("Program activated!");
      router.refresh();
    }
    setActivating(false);
  }

  async function joinProgram(e: React.FormEvent) {
    e.preventDefault();
    setJoining(true);
    const res = await fetch("/api/programs/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invite_code: joinCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to join");
    } else {
      toast.success(`Joined "${data.program_name}"!`);
      router.push(`/programs/${data.program_id}`);
    }
    setJoining(false);
  }

  function copyInviteCode() {
    if (inviteCode) {
      navigator.clipboard.writeText(inviteCode);
      toast.success("Invite code copied!");
    }
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {inviteCode && (
        <button
          onClick={copyInviteCode}
          className="flex items-center gap-1.5 text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 text-sm font-medium px-3 py-2 rounded-xl transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          Copy Code
        </button>
      )}
      {!isCreator && (
        <button
          onClick={() => setShowJoin(!showJoin)}
          className="flex items-center gap-1.5 text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 text-sm font-medium px-3 py-2 rounded-xl transition-colors"
        >
          <LogIn className="w-3.5 h-3.5" />
          Join Program
        </button>
      )}
      {isCreator && status === "pending" && (
        <button
          onClick={activate}
          disabled={activating}
          className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
        >
          {activating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          Activate Program
        </button>
      )}
      {showJoin && (
        <form onSubmit={joinProgram} className="flex items-center gap-2 w-full mt-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="Enter invite code"
            maxLength={8}
            className="bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-amber-500 font-mono tracking-widest uppercase flex-1 transition-colors"
          />
          <button
            type="submit"
            disabled={joining || !joinCode}
            className="bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {joining ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            Join
          </button>
        </form>
      )}
    </div>
  );
}
