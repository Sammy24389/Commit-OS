import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: program } = await supabase.from("programs").select("creator_id, status, name").eq("id", id).single();
  if (!program) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (program.creator_id !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (program.status !== "pending") return NextResponse.json({ error: "Program already started" }, { status: 400 });

  await supabase.from("programs").update({ status: "active" }).eq("id", id);

  const { data: participants } = await supabase.from("program_participants").select("user_id").eq("program_id", id);
  if (participants) {
    await supabase.from("notifications").insert(
      participants.map((p) => ({
        user_id: p.user_id,
        type: "program_started" as const,
        title: "Program Started",
        message: `The program "${program.name}" has started! Time to commit.`,
        data: { program_id: id },
      }))
    );
  }

  return NextResponse.json({ status: "active" });
}
