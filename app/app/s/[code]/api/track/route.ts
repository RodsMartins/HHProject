import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { eventLog } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";

export const runtime = "nodejs";

// Journalise une vue de page participant (suivi d'activité côté admin).
export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { path?: string };
  const path = typeof body.path === "string" ? body.path.slice(0, 300) : null;
  if (!path) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await db.insert(eventLog).values({ participantId: p.id, kind: "page_view", meta: { path } });
  return NextResponse.json({ ok: true });
}
