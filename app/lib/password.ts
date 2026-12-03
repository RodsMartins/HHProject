import bcrypt from "bcryptjs";

const COST = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// Hash factice calculé une fois (paresseusement) : permet une comparaison bcrypt
// à coût constant quand l'utilisateur/le code est inconnu (évite l'oracle de timing).
let dummyHash: Promise<string> | null = null;
export async function verifyDummyPassword(plain: string): Promise<false> {
  dummyHash ??= hashPassword(`dummy-${Math.random()}-${Date.now()}`);
  await bcrypt.compare(plain, await dummyHash).catch(() => false);
  return false;
}
