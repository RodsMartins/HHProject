import { cookies } from "next/headers";
import { db } from "./db";
import { participantSession } from "./schema";
import { and, eq, gt } from "drizzle-orm";
import { newSessionId } from "./codes";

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
