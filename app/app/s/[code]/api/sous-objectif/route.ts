import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant, participantArtifact } from "@/lib/schema";
import { and, eq, sql } from "drizzle-orm";
import { findParticipantByCode } from "@/lib/participant";

export const runtime = "nodejs";

const UNITS = ["jours", "heures", "minutes"];

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    text?: string;
    durationValue?: number;
    durationUnit?: string;
    id?: string;
    score?: number;
  };

  switch (body.action) {
    case "add": {
      const text = (body.text ?? "").trim();
      if (!text) return NextResponse.json({ error: "Texte manquant." }, { status: 400 });
      const durationValue =
        typeof body.durationValue === "number" && body.durationValue > 0 ? Math.round(body.durationValue) : null;
      const durationUnit = UNITS.includes(body.durationUnit ?? "") ? body.durationUnit : null;
      await db.insert(participantArtifact).values({
        participantId: p.id,
        kind: "sous_objectif",
        payload: { text, durationValue, durationUnit, score: 0 },
      });
      return NextResponse.json({ ok: true });
    }
    case "score": {
      const score = Number(body.score);
      if (!body.id || !Number.isInteger(score) || score < 0 || score > 10) {
        return NextResponse.json({ error: "bad_score" }, { status: 400 });
      }
      // Met à jour score dans le payload jsonb (sans écraser le reste).
      await db
        .update(participantArtifact)
        .set({ payload: sql`jsonb_set(payload, '{score}', to_jsonb(${score}::int), true)` })
        .where(and(eq(participantArtifact.id, body.id), eq(participantArtifact.participantId, p.id), eq(participantArtifact.kind, "sous_objectif")));
      return NextResponse.json({ ok: true });
    }
    case "delete": {
      if (!body.id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
      await db
        .delete(participantArtifact)
        .where(and(eq(participantArtifact.id, body.id), eq(participantArtifact.participantId, p.id), eq(participantArtifact.kind, "sous_objectif")));
      return NextResponse.json({ ok: true });
    }
    case "done": {
      await db.update(participant).set({ subObjectivesDoneAt: sql`now()` }).where(eq(participant.id, p.id));
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "action inconnue" }, { status: 400 });
  }
}
