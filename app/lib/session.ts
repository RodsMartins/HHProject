import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { adminSession, adminUser } from "./schema";
import { and, eq, gt } from "drizzle-orm";
import { newSessionId } from "./codes";

const COOKIE_NAME = "hh_admin";
const TTL_DAYS = 30;
const RENEW_AFTER_DAYS = 7;
// Durée de vie absolue d'une session admin, quel que soit le renouvellement glissant.
const ABSOLUTE_MAX_DAYS = 30;

export async function createSession(adminUserId: string): Promise<string> {
  const id = newSessionId();
  const expiresAt = new Date(Date.now() + TTL_DAYS * 86400_000);
  await db.insert(adminSession).values({ id, adminUserId, expiresAt });
  const jar = await cookies();
  jar.set(COOKIE_NAME, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return id;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const sid = jar.get(COOKIE_NAME)?.value;
  if (sid) {
    await db.delete(adminSession).where(eq(adminSession.id, sid));
  }
  jar.delete(COOKIE_NAME);
}

export type SessionUser = { id: string; email: string };

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const sid = jar.get(COOKIE_NAME)?.value;
  if (!sid) return null;
  const now = new Date();
  const rows = await db
    .select({
      id: adminUser.id,
      email: adminUser.email,
      expiresAt: adminSession.expiresAt,
      createdAt: adminSession.createdAt,
    })
    .from(adminSession)
    .innerJoin(adminUser, eq(adminUser.id, adminSession.adminUserId))
    .where(and(eq(adminSession.id, sid), gt(adminSession.expiresAt, now)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  const absoluteEnd = row.createdAt ? row.createdAt.getTime() + ABSOLUTE_MAX_DAYS * 86400_000 : Infinity;
  if (absoluteEnd <= now.getTime()) {
    await db.delete(adminSession).where(eq(adminSession.id, sid));
    return null;
  }

  const ageDays = (TTL_DAYS * 86400_000 - (row.expiresAt.getTime() - now.getTime())) / 86400_000;
  if (ageDays > RENEW_AFTER_DAYS && row.expiresAt.getTime() < absoluteEnd) {
    const newExpires = new Date(Math.min(Date.now() + TTL_DAYS * 86400_000, absoluteEnd));
    await db.update(adminSession).set({ expiresAt: newExpires }).where(eq(adminSession.id, sid));
    try {
      jar.set(COOKIE_NAME, sid, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: newExpires,
      });
    } catch {
      // Rendu de Server Component : cookies en lecture seule. La DB est à jour ; le cookie
      // sera rafraîchi lors d'une prochaine action serveur / route handler.
    }
  }

  return { id: row.id, email: row.email };
}

/**
 * Server-side admin auth gate. Call at the top of every admin page and every
 * admin server action — middleware only checks cookie *presence* (Edge can't
 * reach Postgres), so validated auth MUST happen here. Redirects to the login
 * page when there is no valid DB-backed session.
 */
export async function requireSession(): Promise<SessionUser> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}
