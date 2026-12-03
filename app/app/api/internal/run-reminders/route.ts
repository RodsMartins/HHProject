import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { pushSubscription, notificationLog } from "@/lib/schema";
import { listRemindersForDate } from "@/lib/schedule";
import { sendPush } from "@/lib/push";
import { defaultExercises } from "@/lib/resolve-content";
import { and, eq, sql } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Called every minute by the cron container. Sends push for reminders due "now".
function secretMatches(given: string | null): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected || !given) return false;
  // Compare des empreintes de longueur fixe : temps constant, même si les longueurs diffèrent.
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  // Secret accepté uniquement via l'en-tête (jamais en query string : finirait dans les logs).
  if (!secretMatches(req.headers.get("x-cron-secret"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Current local time HH:MM in server TZ (TZ=Europe/Zurich set in env)
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const nowHM = `${hh}:${mm}`;
  const publicUrl = process.env.PUBLIC_URL ?? "";

  const due = await listRemindersForDate(now);
  const dueNow = due.filter((r) => r.schedule.timeOfDay === nowHM);

  let sent = 0;
  let skipped = 0;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (const r of dueNow) {
    // Dedupe: one notif per schedule per day
    const existing = await db
      .select({ id: notificationLog.id })
      .from(notificationLog)
      .where(and(eq(notificationLog.scheduleId, r.schedule.id), eq(notificationLog.forDate, today)))
      .limit(1);
    if (existing[0]) {
      skipped++;
      continue;
    }

    const subs = await db
      .select()
      .from(pushSubscription)
      .where(eq(pushSubscription.participantId, r.participantId));
    if (subs.length === 0) {
      // No device — log a "pending" notif so admin sees it needs WhatsApp
      await db.insert(notificationLog).values({
        participantId: r.participantId,
        scheduleId: r.schedule.id,
        exerciseKey: r.schedule.exerciseKey,
        forDate: today,
        delivered: false,
        status: "no_device",
      });
      continue;
    }

    const [logRow] = await db
      .insert(notificationLog)
      .values({
        participantId: r.participantId,
        scheduleId: r.schedule.id,
        exerciseKey: r.schedule.exerciseKey,
        forDate: today,
        status: "sent",
      })
      .returning({ id: notificationLog.id });

    const ex = defaultExercises[r.schedule.exerciseKey];
    const title = "C'est l'heure de pratiquer 🌱";
    const bodyText = ex ? `${ex.title} — quelques minutes pour toi.` : "Un exercice t'attend.";
    const targetUrl = `${publicUrl}/s/${r.participantCode}/exercice/${r.schedule.exerciseKey}/core`;

    let anyOk = false;
    for (const s of subs) {
      const result = await sendPush(
        { endpoint: s.endpoint, keys: s.keys as { p256dh: string; auth: string } },
        { title, body: bodyText, url: targetUrl, tag: r.schedule.exerciseKey, notifId: logRow.id },
      );
      if (result.ok) {
        anyOk = true;
        await db.update(pushSubscription).set({ lastOkAt: sql`now()` }).where(eq(pushSubscription.id, s.id));
      } else if (result.gone) {
        await db.delete(pushSubscription).where(eq(pushSubscription.id, s.id));
      } else {
        await db.update(pushSubscription).set({ failedAt: sql`now()` }).where(eq(pushSubscription.id, s.id));
      }
    }
    await db
      .update(notificationLog)
      .set({ delivered: anyOk, status: anyOk ? "sent" : "failed" })
      .where(eq(notificationLog.id, logRow.id));
    sent++;
  }

  return NextResponse.json({ ok: true, time: nowHM, dueNow: dueNow.length, sent, skipped });
}
