import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantArtifact } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";
import { getActiveContracts, getActiveThoughtContracts } from "@/lib/participant-state";

export const runtime = "nodejs";

const MAX_CONTRACTS = 3;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await req.json()) as {
    variant?: string;
    emotions?: string;
    pensee?: string;
    taches?: string;
    valeurs?: string;
  };
  const isThought = body.variant === "pensees";
  const first = (isThought ? body.pensee : body.emotions ?? "")?.trim() ?? "";
  const taches = (body.taches ?? "").trim();
  const valeurs = (body.valeurs ?? "").trim();
  if (!first || !taches || !valeurs) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  // Plafond compté par type de contrat (émotions vs pensées).
  const active = isThought
    ? await getActiveThoughtContracts(p.id)
    : await getActiveContracts(p.id);
  if (active.length >= MAX_CONTRACTS) {
    return NextResponse.json({ error: "limit_reached" }, { status: 400 });
  }

  await db.insert(participantArtifact).values({
    participantId: p.id,
    kind: isThought ? "contract_pensee" : "contract",
    payload: isThought
      ? { pensee: first, taches, valeurs }
      : { emotions: first, taches, valeurs },
  });

  return NextResponse.json({ ok: true });
}
