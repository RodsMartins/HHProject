import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { exerciseAttempt } from "@/lib/schema";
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

  const parsed = await readJsonLimited<{
    moduleKey?: string;
    exerciseKey?: string;
    sectionKey?: string;
    payload?: unknown;
  }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const { moduleKey, exerciseKey, sectionKey, payload } = body;
  if (!moduleKey || !exerciseKey) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  await db.insert(exerciseAttempt).values({
    participantId: p.id,
    moduleKey,
    exerciseKey,
    sectionKey: sectionKey ?? null,
    payload: (payload ?? {}) as object,
  });

  return NextResponse.json({ ok: true });
}
