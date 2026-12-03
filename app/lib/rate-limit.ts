// Limiteur de débit en mémoire (fenêtre glissante). Suffisant ici : une seule
// instance du serveur Next (conteneur hh-app). Remis à zéro à chaque redémarrage.

type Bucket = number[]; // timestamps (ms) des tentatives dans la fenêtre

const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

function sweep(now: number, windowMs: number) {
  if (now - lastSweep < 60_000 && buckets.size < 10_000) return;
  lastSweep = now;
  for (const [k, b] of buckets) {
    if (!b.length || now - b[b.length - 1] > windowMs) buckets.delete(k);
  }
}

/**
 * Enregistre une tentative pour chaque clé et indique si l'une d'elles dépasse
 * `limit` tentatives sur `windowMs`. Les tentatives refusées ne sont pas comptées.
 */
export function rateLimit(
  keys: string[],
  limit: number,
  windowMs: number,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  sweep(now, windowMs);
  let retryAfter = 0;
  const pruned: [string, Bucket][] = [];
  for (const k of keys) {
    const b = (buckets.get(k) ?? []).filter((t) => now - t < windowMs);
    pruned.push([k, b]);
    if (b.length >= limit) retryAfter = Math.max(retryAfter, Math.ceil((b[0] + windowMs - now) / 1000));
  }
  if (retryAfter > 0) {
    for (const [k, b] of pruned) buckets.set(k, b);
    return { ok: false, retryAfterSec: retryAfter };
  }
  for (const [k, b] of pruned) {
    b.push(now);
    buckets.set(k, b);
  }
  return { ok: true };
}

/** IP client : X-Real-IP (posé par le reverse proxy nginx), sinon premier saut de X-Forwarded-For. */
export function clientIp(h: Headers): string {
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim() || "unknown";
  return "unknown";
}

export const AUTH_LIMIT = 10; // par code participant / email admin / IP admin
export const AUTH_IP_LIMIT_PARTICIPANT = 30; // par IP côté participants (NAT partagé : wifi campus)
export const AUTH_WINDOW_MS = 15 * 60_000;

export function rateLimitMessage(retryAfterSec: number): string {
  const min = Math.max(1, Math.ceil(retryAfterSec / 60));
  return `Trop de tentatives. Réessaie dans ${min} minute${min > 1 ? "s" : ""}.`;
}
