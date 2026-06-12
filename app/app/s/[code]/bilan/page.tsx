import Link from "next/link";
import { findParticipantByCode } from "@/lib/participant";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { getResolvedContent } from "@/lib/resolve-content";
import { db } from "@/lib/db";
import { exerciseAttempt } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";

export default async function BilanPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);

  // Chaque exercice proposé = un seul exercice. On compte un exercice comme
  // « réalisé » dès qu'il a au moins une pratique (section core), peu importe
  // le nombre de tentatives ou de sous-étapes.
  const rows = p
    ? await db
        .select({
          moduleKey: exerciseAttempt.moduleKey,
          core: sql<number>`count(*) FILTER (WHERE section_key = 'core')::int`,
        })
        .from(exerciseAttempt)
        .where(eq(exerciseAttempt.participantId, p.id))
        .groupBy(exerciseAttempt.moduleKey)
    : [];
  const done = rows.filter((r) => r.core > 0);
  const total = done.length;
  const { exerciseMap } = await getResolvedContent();

  return (
    <Shell>
      <Heading>Bilan</Heading>
      <Body>
        Vous avez réalisé <strong>{total}</strong> exercice{total > 1 ? "s" : ""} différent{total > 1 ? "s" : ""}.
      </Body>
      <div className="mt-6 space-y-3">
        {done.map((t) => (
          <div key={t.moduleKey} className="rounded-xl border border-[var(--border)] bg-white p-4">
            <div className="text-[15px] text-slate-900">{exerciseMap[t.moduleKey]?.title ?? t.moduleKey}</div>
            <div className="text-xs text-slate-500">{t.core} pratique{t.core > 1 ? "s" : ""}</div>
          </div>
        ))}
        {done.length === 0 && (
          <p className="text-sm text-slate-500">Aucun exercice réalisé pour le moment.</p>
        )}
      </div>
      <div className="mt-6 text-center">
        <Link href={`/s/${code}/historique`} className="text-sm text-[var(--primary)] underline">
          Voir ma progression détaillée →
        </Link>
      </div>
      <NavFooter>
        <Link
          href={`/s/${code}/accueil`}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)]"
        >
          Retour à l'accueil
        </Link>
      </NavFooter>
    </Shell>
  );
}
