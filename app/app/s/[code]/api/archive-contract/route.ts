import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantArtifact } from "@/lib/schema";
import { and, eq, sql } from "drizzle-orm";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{ id?: string }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  if (!body.id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await db
    .update(participantArtifact)
    .set({ archivedAt: sql`now()` })
    .where(and(eq(participantArtifact.id, body.id), eq(participantArtifact.participantId, p.id)));
  return NextResponse.json({ ok: true });
}
