import { db } from "./db";
import { participant } from "./schema";
import { eq, sql } from "drizzle-orm";

export async function findParticipantByCode(code: string) {
  const rows = await db.select().from(participant).where(eq(participant.code, code)).limit(1);
  return rows[0] ?? null;
}

export async function touchParticipant(code: string): Promise<void> {
  await db
    .update(participant)
    .set({ lastSeenAt: sql`now()` })
    .where(eq(participant.code, code));
}
