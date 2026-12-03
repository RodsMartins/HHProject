import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant, response } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { eq, and, max, sql } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{ questionKey?: string; moduleKey?: string; answer?: unknown }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const { questionKey, moduleKey, answer } = body;
  if (!questionKey || typeof questionKey !== "string") {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const cur = await db
    .select({ n: max(response.attemptN) })
    .from(response)
    .where(and(eq(response.participantId, p.id), eq(response.questionKey, questionKey)));
  const next = (cur[0]?.n ?? 0) + 1;

  await db.insert(response).values({
    participantId: p.id,
    questionKey,
    moduleKey: moduleKey ?? null,
    attemptN: next,
    answer: answer as object,
  });

  if (questionKey === "_baseline_complete") {
    await db.update(participant).set({ baselineDoneAt: sql`now()`, consentAt: sql`coalesce(consent_at, now())` }).where(eq(participant.id, p.id));
  }

  return NextResponse.json({ ok: true, attemptN: next });
}
