import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { eventLog } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";

export const runtime = "nodejs";

// Journalise une vue de page participant (suivi d'activité côté admin).
export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{ path?: string }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const path = typeof body.path === "string" ? body.path.slice(0, 300) : null;
  if (!path) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await db.insert(eventLog).values({ participantId: p.id, kind: "page_view", meta: { path } });
  return NextResponse.json({ ok: true });
}
