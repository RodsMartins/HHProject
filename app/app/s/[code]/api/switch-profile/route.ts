import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant, eventLog } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { getProfile } from "@/content/profiles";
import { canChooseSecondProfile } from "@/lib/participant-state";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;

  const parsed = await readJsonLimited<{ profileKey?: string }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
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
