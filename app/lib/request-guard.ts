import { NextResponse } from "next/server";

export const MAX_BODY_BYTES = 100 * 1024; // 100 Ko par requête participant
export const MAX_STRING_CHARS = 10_000; // par champ texte

function tooLong(v: unknown, depth = 0): boolean {
  if (depth > 20) return true;
  if (typeof v === "string") return v.length > MAX_STRING_CHARS;
  if (Array.isArray(v)) return v.some((x) => tooLong(x, depth + 1));
  if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      if (k.length > 200 || tooLong(x, depth + 1)) return true;
    }
  }
  return false;
}

/**
 * Lit un corps JSON en imposant une taille max (corps entier) et une longueur max
 * par chaîne. Retourne `fallback` si le corps est vide ou invalide.
 */
export async function readJsonLimited<T>(
  req: Request,
  fallback: T,
): Promise<{ ok: true; body: T } | { ok: false; res: NextResponse }> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) {
    return { ok: false, res: NextResponse.json({ error: "Contenu trop volumineux." }, { status: 413 }) };
  }
  const text = await req.text().catch(() => "");
  if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
    return { ok: false, res: NextResponse.json({ error: "Contenu trop volumineux." }, { status: 413 }) };
  }
  if (!text) return { ok: true, body: fallback };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: true, body: fallback };
  }
  if (tooLong(parsed)) {
    return {
      ok: false,
      res: NextResponse.json({ error: `Texte trop long (max ${MAX_STRING_CHARS} caractères).` }, { status: 413 }),
    };
  }
  return { ok: true, body: (parsed ?? fallback) as T };
}

const PUSH_HOST_SUFFIXES = [
  ".push.services.mozilla.com",
  ".notify.windows.com",
  ".push.apple.com",
];
const PUSH_HOSTS_EXACT = ["fcm.googleapis.com", "web.push.apple.com", "updates.push.services.mozilla.com"];

/** N'accepte que des endpoints Web Push HTTPS des services connus (anti-SSRF). */
export function isAllowedPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 2048) return false;
  let u: URL;
  try {
    u = new URL(endpoint);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" || u.username || u.password || (u.port && u.port !== "443")) return false;
  const host = u.hostname.toLowerCase();
  return PUSH_HOSTS_EXACT.includes(host) || PUSH_HOST_SUFFIXES.some((s) => host.endsWith(s));
}

export function isValidPushKeys(keys: unknown): keys is { p256dh: string; auth: string } {
  if (!keys || typeof keys !== "object") return false;
  const k = keys as Record<string, unknown>;
  return (
    typeof k.p256dh === "string" && k.p256dh.length > 0 && k.p256dh.length <= 256 &&
    typeof k.auth === "string" && k.auth.length > 0 && k.auth.length <= 128
  );
}
