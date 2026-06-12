import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";
import { getProfile } from "@/content/profiles";
import { eq, sql } from "drizzle-orm";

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

  await db.update(participant).set({ profileKey: pk, profileChosenAt: sql`now()` }).where(eq(participant.id, p.id));
  return NextResponse.json({ ok: true });
}
