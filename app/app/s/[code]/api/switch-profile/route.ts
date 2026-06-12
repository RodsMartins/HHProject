import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant, eventLog } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";
import { findParticipantByCode } from "@/lib/participant";
import { getProfile } from "@/content/profiles";
import { canChooseSecondProfile } from "@/lib/participant-state";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await req.json()) as { profileKey?: string };
  const pk = body.profileKey;
  if (!pk || !getProfile(pk)) {
    return NextResponse.json({ error: "bad_profile" }, { status: 400 });
  }
  if (pk === p.profileKey) {
    return NextResponse.json({ error: "same_profile" }, { status: 400 });
  }
  const unlock = canChooseSecondProfile(p.profileChosenAt as Date | null);
  if (!unlock.ok) {
    return NextResponse.json({ error: "too_early", daysLeft: unlock.daysLeft }, { status: 400 });
  }

  await db.insert(eventLog).values({
    participantId: p.id,
    kind: "profile_switch",
    meta: { from: p.profileKey, to: pk, at: new Date().toISOString() },
  });

  await db
    .update(participant)
    .set({ profileKey: pk, profileChosenAt: sql`now()` })
    .where(eq(participant.id, p.id));

  return NextResponse.json({ ok: true });
}
