import webpush from "web-push";
import { db } from "./db";
import { adminPushSubscription } from "./schema";
import { eq, sql } from "drizzle-orm";
import { isAllowedPushEndpoint } from "./request-guard";

let configured = false;

export function getVapidPublicKey(): string {
  return process.env.VAPID_PUBLIC_KEY ?? "";
}

export function ensureWebPush(): typeof webpush | null {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "mailto:admin@example.com";
  if (!pub || !priv) return null;
  if (!configured) {
    webpush.setVapidDetails(subject, pub, priv);
    configured = true;
  }
  return webpush;
}

export type PushPayload = {
  title: string;
  body: string;
  url: string;
  tag?: string;
  notifId?: string;
};

export type StoredSub = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

export async function sendPush(
  sub: StoredSub,
  payload: PushPayload,
): Promise<{ ok: boolean; gone: boolean; status?: number; error?: string }> {
  const wp = ensureWebPush();
  if (!wp) return { ok: false, gone: false, error: "vapid_not_configured" };
  // Anti-SSRF : n'envoie jamais vers un endpoint hors services push connus.
  if (!isAllowedPushEndpoint(sub.endpoint)) return { ok: false, gone: true, error: "endpoint_not_allowed" };
  try {
    const res = await wp.sendNotification(
      { endpoint: sub.endpoint, keys: sub.keys },
      JSON.stringify(payload),
    );
    return { ok: true, gone: false, status: res.statusCode };
  } catch (e: unknown) {
    const status = (e as { statusCode?: number })?.statusCode;
    // 404/410 = subscription expired/gone
    const gone = status === 404 || status === 410;
    return { ok: false, gone, status, error: String(e) };
  }
}

/** Envoie une notification push à tous les appareils admin abonnés. */
export async function notifyAdmins(payload: PushPayload): Promise<void> {
  if (!ensureWebPush()) return;
  const subs = await db.select().from(adminPushSubscription);
  for (const s of subs) {
    const res = await sendPush(
      { endpoint: s.endpoint, keys: s.keys as { p256dh: string; auth: string } },
      payload,
    );
    if (res.ok) {
      await db.update(adminPushSubscription).set({ lastOkAt: sql`now()` }).where(eq(adminPushSubscription.id, s.id));
    } else if (res.gone) {
      await db.delete(adminPushSubscription).where(eq(adminPushSubscription.id, s.id));
    } else {
      await db.update(adminPushSubscription).set({ failedAt: sql`now()` }).where(eq(adminPushSubscription.id, s.id));
    }
  }
}
