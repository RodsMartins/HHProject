import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pushSubscription } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";
import { and, eq, sql } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const body = (await req.json()) as {
    endpoint?: string;
    keys?: { p256dh: string; auth: string };
    userAgent?: string;
  };
  if (!body.endpoint || !body.keys?.p256dh || !body.keys?.auth) {
    return NextResponse.json({ error: "bad_subscription" }, { status: 400 });
  }
  await db
    .insert(pushSubscription)
    .values({
      participantId: p.id,
      endpoint: body.endpoint,
      keys: body.keys,
      userAgent: body.userAgent ?? null,
    })
    .onConflictDoUpdate({
      target: [pushSubscription.participantId, pushSubscription.endpoint],
      set: { keys: body.keys, failedAt: null, userAgent: body.userAgent ?? null },
    });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { endpoint?: string };
  if (body.endpoint) {
    await db
      .delete(pushSubscription)
      .where(and(eq(pushSubscription.participantId, p.id), eq(pushSubscription.endpoint, body.endpoint)));
  }
  return NextResponse.json({ ok: true });
}
