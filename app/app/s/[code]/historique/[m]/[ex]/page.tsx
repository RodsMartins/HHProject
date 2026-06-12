import Link from "next/link";
import { notFound } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getResolvedExercise } from "@/lib/resolve-content";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { db } from "@/lib/db";
import { exerciseAttempt } from "@/lib/schema";
import { and, desc, eq } from "drizzle-orm";
import { summarizeAttemptItems } from "@/lib/progression";
import { AttemptList } from "@/components/student/AttemptList";

export default async function ExerciseHistoryPage({
  params,
}: {
  params: Promise<{ code: string; m: string; ex: string }>;
}) {
  const { code, m, ex } = await params;
  // m and ex are both the exercise key now (kept for backward URL stability)
  const exerciseKey = ex;
  const exercise = await getResolvedExercise(exerciseKey);
  if (!exercise) notFound();
  const p = await findParticipantByCode(code);
  if (!p) notFound();

  const rows = await db
    .select()
    .from(exerciseAttempt)
    .where(
      and(
        eq(exerciseAttempt.participantId, p.id),
        eq(exerciseAttempt.moduleKey, exerciseKey),
        // Ne lister que les pratiques (core), pas la démonstration d'intro :
        // une seule pratique = une seule tentative.
        eq(exerciseAttempt.sectionKey, "core"),
      ),
    )
    .orderBy(desc(exerciseAttempt.createdAt));

  const allItems = [...exercise.introItems, ...exercise.coreItems];
  const summaries = rows.map((r) =>
    summarizeAttemptItems(allItems, r.payload, r.createdAt as Date),
  );

  return (
    <Shell>
      <div className="h-1.5 -mx-5 mb-4" style={{ background: exercise.theme }} />
      <Heading>{exercise.title}</Heading>
      <Body>
        {summaries.length === 0
          ? "Vous n'avez pas encore fait cet exercice."
          : `${summaries.length} tentative${summaries.length > 1 ? "s" : ""} enregistrée${summaries.length > 1 ? "s" : ""}.`}
      </Body>
      <div className="mt-6">
        <AttemptList summaries={summaries} />
      </div>
      <NavFooter>
        <div className="flex gap-3">
          <Link
            href={`/s/${code}/historique`}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-white border border-[var(--border)] px-5 text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            Retour
          </Link>
          <Link
            href={`/s/${code}/exercice/${exerciseKey}`}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)]"
          >
            Refaire
          </Link>
        </div>
      </NavFooter>
    </Shell>
  );
}
