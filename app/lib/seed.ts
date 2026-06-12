import { db } from "./db";
import { adminUser } from "./schema";
import { hashPassword } from "./password";

let seeded = false;

export async function ensureAdminSeed(): Promise<void> {
  if (seeded) return;
  const email = process.env.SEED_ADMIN_EMAIL;
  const pw = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !pw) {
    seeded = true;
    return;
  }
  try {
    const existing = await db.select({ id: adminUser.id }).from(adminUser).limit(1);
    if (existing.length === 0) {
      const hash = await hashPassword(pw);
      await db.insert(adminUser).values({ email, passwordHash: hash });
      console.log(`[seed] admin user created: ${email}`);
    }
    seeded = true;
  } catch (e) {
    console.error("[seed] failed:", e);
  }
}
