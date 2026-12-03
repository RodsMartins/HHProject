import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { adminPushSubscription } from "@/lib/schema";
import { and, eq } from "drizzle-orm";
import { getSession } from "@/lib/session";
import { isAllowedPushEndpoint, isValidPushKeys } from "@/lib/request-guard";

export const runtime = "nodejs";

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  await db
    .delete(adminPushSubscription)
    .where(and(eq(adminPushSubscription.id, id), eq(adminPushSubscription.adminUserId, session.id)));
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as {
    endpoint?: string;
    keys?: { p256dh: string; auth: string };
    userAgent?: string;
  };
  if (!isAllowedPushEndpoint(body.endpoint) || !isValidPushKeys(body.keys)) {
    return NextResponse.json({ error: "bad_subscription" }, { status: 400 });
  }
  const userAgent = typeof body.userAgent === "string" ? body.userAgent.slice(0, 500) : null;
  await db
    .insert(adminPushSubscription)
    .values({
      adminUserId: session.id,
      endpoint: body.endpoint,
      keys: body.keys,
      userAgent,
    })
    .onConflictDoUpdate({
      target: [adminPushSubscription.adminUserId, adminPushSubscription.endpoint],
      set: { keys: body.keys, failedAt: null, userAgent },
    });
  return NextResponse.json({ ok: true });
}
