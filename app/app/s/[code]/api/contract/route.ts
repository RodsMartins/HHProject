import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participantArtifact } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { getActiveContracts, getActiveThoughtContracts } from "@/lib/participant-state";

export const runtime = "nodejs";

const MAX_CONTRACTS = 3;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;

  const parsed = await readJsonLimited<{
    variant?: string;
    emotions?: string;
    pensee?: string;
    taches?: string;
    valeurs?: string;
  }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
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
