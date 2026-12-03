import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantTask } from "@/lib/schema";
import { and, eq, sql } from "drizzle-orm";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { isTaskColor } from "@/lib/task-colors";

export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ code: string; id: string }> },
) {
  const { code, id } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{
    text?: string;
    priority?: string;
    color?: string | null;
    done?: boolean;
    dueDate?: string | null;
  }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const patch: Record<string, unknown> = { updatedAt: sql`now()` };
  if (typeof body.text === "string") patch.text = body.text;
  if (body.priority && ["P1", "P2", "P3"].includes(body.priority)) patch.priority = body.priority;
  if (body.color === null || isTaskColor(body.color)) patch.color = body.color ?? null;
  if (typeof body.done === "boolean") patch.doneAt = body.done ? sql`now()` : null;
  if (body.dueDate !== undefined) patch.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  await db
    .update(participantTask)
    .set(patch)
    .where(and(eq(participantTask.id, id), eq(participantTask.participantId, p.id)));
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ code: string; id: string }> },
) {
  const { code, id } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  await db
    .delete(participantTask)
    .where(and(eq(participantTask.id, id), eq(participantTask.participantId, p.id)));
  return NextResponse.json({ ok: true });
}
