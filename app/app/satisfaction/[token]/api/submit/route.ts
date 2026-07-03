import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { surveyInvitation, surveyResponse } from "@/lib/schema";
import { and, eq, isNull } from "drizzle-orm";
import { REQUIRED_SCALE_KEYS, type ScaleKey } from "@/content/satisfaction";

export const runtime = "nodejs";

function cleanText(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t.slice(0, 5000) : null;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const rows = await db
    .select()
    .from(surveyInvitation)
    .where(eq(surveyInvitation.token, token))
    .limit(1);
  const inv = rows[0];
  if (!inv) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (inv.revokedAt || inv.completedAt)
    return NextResponse.json({ error: "already_used" }, { status: 409 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  if (typeof body.prelimUsedSimilar !== "boolean")
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const usedSimilar = body.prelimUsedSimilar;

  const scales = {} as Record<ScaleKey, number>;
  for (const k of REQUIRED_SCALE_KEYS) {
    const v = body[k];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > 5)
      return NextResponse.json({ error: "bad_request" }, { status: 400 });
    scales[k] = v;
  }

  // Commentaires facultatifs par question : uniquement les clés d'échelle connues.
  const comments: Record<string, string> = {};
  if (body.comments && typeof body.comments === "object") {
    const raw = body.comments as Record<string, unknown>;
    for (const k of REQUIRED_SCALE_KEYS) {
      const c = cleanText(raw[k]);
      if (c) comments[k] = c;
    }
  }

  try {
    await db.transaction(async (tx) => {
      // Usage unique : ne complète que si le lien est encore actif (anti double-envoi).
      const updated = await tx
        .update(surveyInvitation)
        .set({ completedAt: new Date() })
        .where(
          and(
            eq(surveyInvitation.id, inv.id),
            isNull(surveyInvitation.completedAt),
            isNull(surveyInvitation.revokedAt)
          )
        )
        .returning({ id: surveyInvitation.id });
      if (updated.length === 0) throw new Error("already_used");

      await tx.insert(surveyResponse).values({
        invitationId: inv.id,
        prelimUsedSimilar: usedSimilar,
        prelimFunctions: usedSimilar ? cleanText(body.prelimFunctions) : null,
        prelimHelped: usedSimilar ? cleanText(body.prelimHelped) : null,
        ...scales,
        q7Comment: cleanText(body.q7_comment),
        q13Comment: cleanText(body.q13_comment),
        fComment: cleanText(body.f_comment),
        q21Suggestions: cleanText(body.q21_suggestions),
        comments,
      });
    });
  } catch (e) {
    if (e instanceof Error && e.message === "already_used")
      return NextResponse.json({ error: "already_used" }, { status: 409 });
    console.error("satisfaction submit failed", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
