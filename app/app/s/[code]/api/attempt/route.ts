import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { exerciseAttempt } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await req.json()) as {
    moduleKey?: string;
    exerciseKey?: string;
    sectionKey?: string;
    payload?: unknown;
  };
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
