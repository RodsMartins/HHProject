import { db } from "./db";
import { exerciseAttempt, participantArtifact, response } from "./schema";
import { and, desc, eq, isNull, sql } from "drizzle-orm";

export type ExerciseProgress = {
  exerciseKey: string;
  introDone: boolean;
  coreCount: number;
  lastAt: Date | null;
};

export async function getExerciseProgress(participantId: string): Promise<Map<string, ExerciseProgress>> {
  const rows = await db
    .select({
      exerciseKey: exerciseAttempt.moduleKey,
      sectionKey: exerciseAttempt.sectionKey,
      n: sql<number>`count(*)::int`,
      lastAt: sql<Date>`max(created_at)`,
    })
    .from(exerciseAttempt)
    .where(eq(exerciseAttempt.participantId, participantId))
    .groupBy(exerciseAttempt.moduleKey, exerciseAttempt.sectionKey);

  const m = new Map<string, ExerciseProgress>();
  for (const r of rows) {
    const cur = m.get(r.exerciseKey) ?? {
      exerciseKey: r.exerciseKey,
      introDone: false,
      coreCount: 0,
      lastAt: null,
    };
    if (r.sectionKey === "intro") cur.introDone = true;
    if (r.sectionKey === "core") cur.coreCount = r.n;
    const lastAt = r.lastAt ? new Date(r.lastAt) : null;
    if (lastAt && (!cur.lastAt || lastAt > cur.lastAt)) cur.lastAt = lastAt;
    m.set(r.exerciseKey, cur);
  }
  return m;
}

export type Contract = {
  id: string;
  emotions: string;
  taches: string;
  valeurs: string;
  createdAt: Date;
};

export async function getActiveContracts(participantId: string): Promise<Contract[]> {
  const rows = await db
    .select()
    .from(participantArtifact)
    .where(
      and(
        eq(participantArtifact.participantId, participantId),
        eq(participantArtifact.kind, "contract"),
        isNull(participantArtifact.archivedAt),
      ),
    )
    .orderBy(desc(participantArtifact.createdAt));
  return rows.map((r) => {
    const p = r.payload as { emotions: string; taches: string; valeurs: string };
    return {
      id: r.id,
      emotions: p.emotions,
      taches: p.taches,
      valeurs: p.valeurs,
      createdAt: r.createdAt as Date,
    };
  });
}

export async function getAllContracts(
  participantId: string,
): Promise<(Contract & { archivedAt: Date | null })[]> {
  const rows = await db
    .select()
    .from(participantArtifact)
    .where(
      and(
        eq(participantArtifact.participantId, participantId),
        eq(participantArtifact.kind, "contract"),
      ),
    )
    .orderBy(desc(participantArtifact.createdAt));
  return rows.map((r) => {
    const p = r.payload as { emotions: string; taches: string; valeurs: string };
    return {
      id: r.id,
      emotions: p.emotions,
      taches: p.taches,
      valeurs: p.valeurs,
      createdAt: r.createdAt as Date,
      archivedAt: r.archivedAt as Date | null,
    };
  });
}

export type ThoughtContract = {
  id: string;
  pensee: string;
  taches: string;
  valeurs: string;
  createdAt: Date;
};

export async function getActiveThoughtContracts(participantId: string): Promise<ThoughtContract[]> {
  const rows = await db
    .select()
    .from(participantArtifact)
    .where(
      and(
        eq(participantArtifact.participantId, participantId),
        eq(participantArtifact.kind, "contract_pensee"),
        isNull(participantArtifact.archivedAt),
      ),
    )
    .orderBy(desc(participantArtifact.createdAt));
  return rows.map((r) => {
    const p = r.payload as { pensee: string; taches: string; valeurs: string };
    return {
      id: r.id,
      pensee: p.pensee,
      taches: p.taches,
      valeurs: p.valeurs,
      createdAt: r.createdAt as Date,
    };
  });
}

export async function getAllThoughtContracts(
  participantId: string,
): Promise<(ThoughtContract & { archivedAt: Date | null })[]> {
  const rows = await db
    .select()
    .from(participantArtifact)
    .where(
      and(
        eq(participantArtifact.participantId, participantId),
        eq(participantArtifact.kind, "contract_pensee"),
      ),
    )
    .orderBy(desc(participantArtifact.createdAt));
  return rows.map((r) => {
    const p = r.payload as { pensee: string; taches: string; valeurs: string };
    return {
      id: r.id,
      pensee: p.pensee,
      taches: p.taches,
      valeurs: p.valeurs,
      createdAt: r.createdAt as Date,
      archivedAt: r.archivedAt as Date | null,
    };
  });
}

/** Objectif initial choisi par le participant au baseline (dernière version). */
export async function getInitialObjective(participantId: string): Promise<string | null> {
  const rows = await db
    .select({ answer: response.answer })
    .from(response)
    .where(and(eq(response.participantId, participantId), eq(response.questionKey, "objectif_personnel")))
    .orderBy(desc(response.attemptN))
    .limit(1);
  const a = rows[0]?.answer;
  if (a == null) return null;
  const s = typeof a === "string" ? a : String(a);
  return s.trim() ? s.trim() : null;
}

export function canChooseSecondProfile(profileChosenAt: Date | null): { ok: boolean; daysLeft: number } {
  if (!profileChosenAt) return { ok: false, daysLeft: 14 };
  const elapsed = Date.now() - profileChosenAt.getTime();
  const days = elapsed / 86400_000;
  const daysLeft = Math.max(0, Math.ceil(14 - days));
  return { ok: days >= 14, daysLeft };
}
