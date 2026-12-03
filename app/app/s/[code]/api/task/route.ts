import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantTask } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { isTaskColor } from "@/lib/task-colors";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{ text?: string; priority?: string; color?: string; dueDate?: string | null }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const text = (body.text ?? "").trim();
  if (!text) return NextResponse.json({ error: "missing_text" }, { status: 400 });
  const priority = ["P1", "P2", "P3"].includes(body.priority ?? "") ? body.priority! : "P2";
  const color = isTaskColor(body.color) ? body.color : null;
  const dueDate = body.dueDate ? new Date(body.dueDate) : null;
  const [row] = await db
    .insert(participantTask)
    .values({ participantId: p.id, text, priority, color, dueDate })
    .returning();
  return NextResponse.json({
    ok: true,
    task: {
      id: row.id,
      text: row.text,
      priority: row.priority,
      color: row.color,
      dueDate: row.dueDate,
      doneAt: row.doneAt,
      createdAt: row.createdAt,
    },
  });
}
