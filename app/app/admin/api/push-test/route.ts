import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { adminPushSubscription } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";
import { getSession } from "@/lib/session";
import { sendPush } from "@/lib/push";

export const runtime = "nodejs";

// Envoie une notification de test aux appareils de l'admin connecté.
export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const subs = await db
    .select()
    .from(adminPushSubscription)
    .where(eq(adminPushSubscription.adminUserId, session.id));

  if (subs.length === 0) {
    return NextResponse.json({ error: "Aucun appareil abonné. Active d'abord les notifications sur cet appareil." }, { status: 400 });
  }

  const payload = {
    title: "Test ✅",
    body: "Les notifications de rappels fonctionnent bien.",
    url: `${process.env.PUBLIC_URL ?? ""}/admin/reminders`,
    tag: "admin-test",
  };

  let sent = 0;
  for (const s of subs) {
    const res = await sendPush(
      { endpoint: s.endpoint, keys: s.keys as { p256dh: string; auth: string } },
      payload,
    );
    console.log(
      `[push-test] admin=${session.email} host=${new URL(s.endpoint).host} ok=${res.ok} status=${res.status ?? "?"}${res.error ? ` err=${res.error}` : ""}`,
    );
    if (res.ok) {
      sent++;
      await db.update(adminPushSubscription).set({ lastOkAt: sql`now()` }).where(eq(adminPushSubscription.id, s.id));
    } else if (res.gone) {
      await db.delete(adminPushSubscription).where(eq(adminPushSubscription.id, s.id));
    } else {
      await db.update(adminPushSubscription).set({ failedAt: sql`now()` }).where(eq(adminPushSubscription.id, s.id));
    }
  }

  return NextResponse.json({ ok: true, sent });
}
