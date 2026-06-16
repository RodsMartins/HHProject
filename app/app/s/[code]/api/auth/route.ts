import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { participant } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { findParticipantByCode } from "@/lib/participant";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  createParticipantSession,
  destroyParticipantSession,
  getParticipantSession,
} from "@/lib/participant-auth";

export const runtime = "nodejs";

const MIN = 6;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "Lien invalide." }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    password?: string;
    confirm?: string;
  };
  const action = body.action;
  const password = (body.password ?? "").trim();

  if (action === "logout") {
    await destroyParticipantSession();
    return NextResponse.json({ ok: true });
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
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "action inconnue" }, { status: 400 });
}
