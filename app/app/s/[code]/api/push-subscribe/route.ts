import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pushSubscription } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited, isAllowedPushEndpoint, isValidPushKeys } from "@/lib/request-guard";
import { and, eq, sql } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{
    endpoint?: string;
    keys?: { p256dh: string; auth: string };
    userAgent?: string;
  }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  if (!isAllowedPushEndpoint(body.endpoint) || !isValidPushKeys(body.keys)) {
    return NextResponse.json({ error: "bad_subscription" }, { status: 400 });
  }
  const userAgent = typeof body.userAgent === "string" ? body.userAgent.slice(0, 500) : null;
  await db
    .insert(pushSubscription)
    .values({
      participantId: p.id,
      endpoint: body.endpoint,
      keys: body.keys,
      userAgent,
    })
    .onConflictDoUpdate({
      target: [pushSubscription.participantId, pushSubscription.endpoint],
      set: { keys: body.keys, failedAt: null, userAgent },
    });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{ endpoint?: string }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  if (body.endpoint) {
    await db
      .delete(pushSubscription)
      .where(and(eq(pushSubscription.participantId, p.id), eq(pushSubscription.endpoint, body.endpoint)));
  }
  return NextResponse.json({ ok: true });
}
