import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { findParticipantByCode } from "@/lib/participant";
import { hashPassword, verifyDummyPassword, verifyPassword } from "@/lib/password";
import {
  createParticipantSession,
  deleteParticipantSessions,
  destroyParticipantSession,
  getParticipantSession,
} from "@/lib/participant-auth";
import { AUTH_IP_LIMIT_PARTICIPANT, AUTH_LIMIT, AUTH_WINDOW_MS, clientIp, rateLimit, rateLimitMessage } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MIN = 8;
const MAX = 200;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    password?: string;
    confirm?: string;
  };
  const action = body.action;
  const password = (typeof body.password === "string" ? body.password : "").trim();

  if (action === "logout") {
    await destroyParticipantSession();
    return NextResponse.json({ ok: true });
  }

  // Limite de débit (par IP et par code) sur login/signup/change, avant tout bcrypt.
  if (action === "signup" || action === "login" || action === "change") {
    let rl = rateLimit([`p-ip:${clientIp(req.headers)}`], AUTH_IP_LIMIT_PARTICIPANT, AUTH_WINDOW_MS);
    if (rl.ok) rl = rateLimit([`p-code:${code}`], AUTH_LIMIT, AUTH_WINDOW_MS);
    if (!rl.ok) {
      return NextResponse.json(
        { error: rateLimitMessage(rl.retryAfterSec) },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      );
    }
  }
  if (password.length > MAX) {
    return NextResponse.json({ error: `Le mot de passe doit faire au plus ${MAX} caractères.` }, { status: 400 });
  }

  const p = /^[a-z0-9]{6,12}$/.test(code) ? await findParticipantByCode(code) : null;
  if (!p) {
    if (action === "login") {
      // Même réponse (et même coût) qu'un mauvais mot de passe : pas d'oracle sur l'existence du code.
      await verifyDummyPassword(password);
      return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
    }
    return NextResponse.json({ error: "Lien invalide." }, { status: 404 });
  }

  if (action === "signup") {
    if (p.passwordHash) return NextResponse.json({ error: "Un mot de passe existe déjà — connecte-toi." }, { status: 400 });
    if (password.length < MIN) return NextResponse.json({ error: `Le mot de passe doit faire au moins ${MIN} caractères.` }, { status: 400 });
    if (password !== (body.confirm ?? "").trim()) return NextResponse.json({ error: "Les deux mots de passe ne correspondent pas." }, { status: 400 });
    const hash = await hashPassword(password);
    await db.update(participant).set({ passwordHash: hash, mustChangePassword: false }).where(eq(participant.id, p.id));
    await createParticipantSession(p.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "login") {
    if (!p.passwordHash) return NextResponse.json({ error: "Aucun compte — crée d'abord ton mot de passe." }, { status: 400 });
    const ok = await verifyPassword(password, p.passwordHash);
    if (!ok) return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
    await destroyParticipantSession();
    await createParticipantSession(p.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "change") {
    // Autorisé si session valide pour ce participant (cas changement obligatoire après reset admin).
    const sess = await getParticipantSession();
    if (!sess || sess.participantId !== p.id) return NextResponse.json({ error: "Session expirée — reconnecte-toi." }, { status: 401 });
    if (password.length < MIN) return NextResponse.json({ error: `Le mot de passe doit faire au moins ${MIN} caractères.` }, { status: 400 });
    if (password !== (body.confirm ?? "").trim()) return NextResponse.json({ error: "Les deux mots de passe ne correspondent pas." }, { status: 400 });
    const hash = await hashPassword(password);
    await db.update(participant).set({ passwordHash: hash, mustChangePassword: false }).where(eq(participant.id, p.id));
    // Révoque toutes les autres sessions (ex. session d'un attaquant après reset admin).
    await deleteParticipantSessions(p.id, true);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "action inconnue" }, { status: 400 });
}
