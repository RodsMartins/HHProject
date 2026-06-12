import { cookies } from "next/headers";
import { db } from "./db";
import { adminSession, adminUser } from "./schema";
import { and, eq, gt } from "drizzle-orm";
import { newSessionId } from "./codes";

const COOKIE_NAME = "hh_admin";
const TTL_DAYS = 30;
const RENEW_AFTER_DAYS = 7;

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
    })
    .from(adminSession)
    .innerJoin(adminUser, eq(adminUser.id, adminSession.adminUserId))
    .where(and(eq(adminSession.id, sid), gt(adminSession.expiresAt, now)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  const ageDays = (TTL_DAYS * 86400_000 - (row.expiresAt.getTime() - now.getTime())) / 86400_000;
  if (ageDays > RENEW_AFTER_DAYS) {
    const newExpires = new Date(Date.now() + TTL_DAYS * 86400_000);
    await db.update(adminSession).set({ expiresAt: newExpires }).where(eq(adminSession.id, sid));
    jar.set(COOKIE_NAME, sid, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: newExpires,
    });
  }

  return { id: row.id, email: row.email };
}
