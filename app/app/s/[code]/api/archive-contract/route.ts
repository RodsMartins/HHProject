import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantArtifact } from "@/lib/schema";
import { and, eq, sql } from "drizzle-orm";
import { findParticipantByCode } from "@/lib/participant";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const body = (await req.json()) as { id?: string };
  if (!body.id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await db
    .update(participantArtifact)
    .set({ archivedAt: sql`now()` })
    .where(and(eq(participantArtifact.id, body.id), eq(participantArtifact.participantId, p.id)));
  return NextResponse.json({ ok: true });
}
