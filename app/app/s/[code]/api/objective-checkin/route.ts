import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantArtifact } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";

export const runtime = "nodejs";

// Auto-évaluation 1-10 de la progression vers l'objectif initial, enregistrée à chaque reconnexion.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;

  const parsed = await readJsonLimited<{ value?: number }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const value = Number(body.value);
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    return NextResponse.json({ error: "bad_value" }, { status: 400 });
  }

  await db.insert(participantArtifact).values({
    participantId: p.id,
    kind: "objectif_checkin",
    payload: { value },
  });

  return NextResponse.json({ ok: true });
}
