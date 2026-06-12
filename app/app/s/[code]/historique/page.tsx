import Link from "next/link";
import { redirect } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getExercisesForProfileResolved } from "@/lib/resolve-content";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { db } from "@/lib/db";
import { exerciseAttempt } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";

export default async function HistoriquePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p?.profileKey) redirect(`/s/${code}/profil`);
  const exs = await getExercisesForProfileResolved(p.profileKey);

  const counts = await db
    .select({
      exerciseKey: exerciseAttempt.moduleKey,
      sectionKey: exerciseAttempt.sectionKey,
      n: sql<number>`count(*)::int`,
      last: sql<Date>`max(created_at)`,
    })
    .from(exerciseAttempt)
    .where(eq(exerciseAttempt.participantId, p.id))
    .groupBy(exerciseAttempt.moduleKey, exerciseAttempt.sectionKey);

  type Stat = { introDone: boolean; coreCount: number; last: Date | null };
  const byEx = new Map<string, Stat>();
  for (const c of counts) {
    const cur = byEx.get(c.exerciseKey) ?? { introDone: false, coreCount: 0, last: null };
    if (c.sectionKey === "intro") cur.introDone = true;
    if (c.sectionKey === "core") cur.coreCount = c.n;
    const last = c.last ? new Date(c.last) : null;
    if (last && (!cur.last || last > cur.last)) cur.last = last;
    byEx.set(c.exerciseKey, cur);
  }

  return (
    <Shell>
      <Heading>Ma progression</Heading>
      <Body>
        Toutes tes tentatives passées. Refaire un exercice permet de comparer ton ressenti dans le temps.
      </Body>

      <div className="mt-6 space-y-3">
        {exs.map((e) => {
          const s = byEx.get(e.key);
          // Une tentative = une pratique (core). L'intro est une démonstration unique.
          const total = s?.coreCount ?? 0;
          return (
            <div
              key={e.key}
              className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden"
            >
              <div className="h-1.5" style={{ background: e.theme }} />
              <div className="p-4">
                <div className="flex items-baseline justify-between">
                  <div className="text-[16px] font-medium text-slate-900">{e.title}</div>
                  <div className="text-xs text-slate-500">
                    {total} tentative{total > 1 ? "s" : ""}
                  </div>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Intro {s?.introDone ? "✓ faite" : "à faire"} ·
                  {" "}Pratique {s?.coreCount ?? 0} fois
                  {s?.last
                    ? ` · dernière le ${s.last.toLocaleDateString("fr-CH", { day: "numeric", month: "short" })}`
                    : ""}
                </div>
                <div className="mt-3 flex gap-3 text-sm">
                  {(s?.coreCount ?? 0) > 0 && (
                    <Link
                      href={`/s/${code}/historique/${e.key}/${e.key}`}
                      className="text-[var(--primary)] hover:underline"
                    >
                      Voir les tentatives →
                    </Link>
                  )}
                  <Link
                    href={`/s/${code}/exercice/${e.key}`}
                    className="text-slate-500 hover:text-[var(--primary)]"
                  >
                    {s?.introDone ? "Refaire" : "Commencer"} →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <NavFooter>
        <Link
          href={`/s/${code}/accueil`}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-white border border-[var(--border)] px-5 text-base font-medium text-slate-800 hover:bg-slate-50"
        >
          Retour à l'accueil
        </Link>
      </NavFooter>
    </Shell>
  );
}
