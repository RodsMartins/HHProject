import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantArtifact } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";

export const runtime = "nodejs";

// Auto-évaluation 1-10 de la progression vers l'objectif initial, enregistrée à chaque reconnexion.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await req.json()) as { value?: number };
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
