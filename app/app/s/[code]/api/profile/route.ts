import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { getProfile } from "@/content/profiles";
import { eq, sql } from "drizzle-orm";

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

  await db.update(participant).set({ profileKey: pk, profileChosenAt: sql`now()` }).where(eq(participant.id, p.id));
  return NextResponse.json({ ok: true });
}
