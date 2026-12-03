import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "./db";
import { participantSession } from "./schema";
import { and, eq, gt, ne } from "drizzle-orm";
import { newSessionId } from "./codes";
import { findParticipantByCode } from "./participant";

const COOKIE = "hh_p";
const TTL_DAYS = 90;

export async function createParticipantSession(participantId: string): Promise<void> {
  const id = newSessionId();
  const expiresAt = new Date(Date.now() + TTL_DAYS * 86400_000);
  await db.insert(participantSession).values({ id, participantId, expiresAt });
  const jar = await cookies();
  jar.set(COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getParticipantSession(): Promise<{ participantId: string } | null> {
  const jar = await cookies();
  const sid = jar.get(COOKIE)?.value;
  if (!sid) return null;
  const rows = await db
    .select({ pid: participantSession.participantId })
    .from(participantSession)
    .where(and(eq(participantSession.id, sid), gt(participantSession.expiresAt, new Date())))
    .limit(1);
  return rows[0] ? { participantId: rows[0].pid } : null;
}

export async function destroyParticipantSession(): Promise<void> {
  const jar = await cookies();
  const sid = jar.get(COOKIE)?.value;
  if (sid) await db.delete(participantSession).where(eq(participantSession.id, sid));
  jar.delete(COOKIE);
}

/** Supprime toutes les sessions d'un participant (sauf, optionnellement, la session courante). */
export async function deleteParticipantSessions(participantId: string, exceptCurrent = false): Promise<void> {
  if (exceptCurrent) {
    const jar = await cookies();
    const sid = jar.get(COOKIE)?.value;
    if (sid) {
      await db
        .delete(participantSession)
        .where(and(eq(participantSession.participantId, participantId), ne(participantSession.id, sid)));
      return;
    }
  }
  await db.delete(participantSession).where(eq(participantSession.participantId, participantId));
}

type Participant = NonNullable<Awaited<ReturnType<typeof findParticipantByCode>>>;

/**
 * Garde d'authentification des route handlers /s/[code]/api/* (hors `auth`).
 * Vérifie que le cookie hh_p correspond à une session valide pour CE participant,
 * qu'un mot de passe existe et qu'aucun changement obligatoire n'est en attente.
 * Code inconnu et session invalide renvoient la même réponse 401 (pas d'oracle).
 */
export async function requireParticipant(
  code: string,
): Promise<{ ok: true; p: Participant } | { ok: false; res: NextResponse }> {
  const deny = { ok: false as const, res: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  if (typeof code !== "string" || !/^[a-z0-9]{6,12}$/.test(code)) return deny;
  const p = await findParticipantByCode(code);
  if (!p || !p.passwordHash || p.mustChangePassword) return deny;
  const sess = await getParticipantSession();
  if (!sess || sess.participantId !== p.id) return deny;
  return { ok: true, p };
}
