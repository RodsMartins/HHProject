import webpush from "web-push";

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
): Promise<{ ok: boolean; gone: boolean; error?: string }> {
  const wp = ensureWebPush();
  if (!wp) return { ok: false, gone: false, error: "vapid_not_configured" };
  try {
    await wp.sendNotification(
      { endpoint: sub.endpoint, keys: sub.keys },
      JSON.stringify(payload),
    );
    return { ok: true, gone: false };
  } catch (e: unknown) {
    const status = (e as { statusCode?: number })?.statusCode;
    // 404/410 = subscription expired/gone
    const gone = status === 404 || status === 410;
    return { ok: false, gone, error: String(e) };
  }
}
