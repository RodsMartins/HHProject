import Link from "next/link";
import { redirect } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getExercisesForProfileResolved, getResolvedProfile } from "@/lib/resolve-content";
import { Shell, Heading } from "@/components/student/Shell";
import { getExerciseProgress, getActiveContracts, getActiveThoughtContracts, canChooseSecondProfile, getInitialObjective, getSubObjectives } from "@/lib/participant-state";
import { ContractCard, ThoughtContractCard } from "@/components/student/ContractForm";
import { db } from "@/lib/db";
import { exerciseAttempt } from "@/lib/schema";
import { and, eq, sql } from "drizzle-orm";
import { listActiveTasks } from "@/lib/tasks";
import { ProfileButton } from "@/components/student/ProfileButton";
import { PushSetup } from "@/components/student/PushSetup";
import { LogoutButton } from "@/components/student/LogoutButton";
import { ReminderManager } from "@/components/student/ReminderManager";
import { listSchedulesForParticipant, describeSchedule } from "@/lib/schedule";
import { getVapidPublicKey } from "@/lib/push";

const PRIORITY_COLOR: Record<string, string> = {
  P1: "#B45656",
  P2: "#C99B5B",
  P3: "#94A3B8",
};

export default async function AccueilPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) redirect(`/s/${code}`);
  if (!p.profileKey) redirect(`/s/${code}/profil`);

  const profile = await getResolvedProfile(p.profileKey);
  const exercises = await getExercisesForProfileResolved(p.profileKey);
  const progress = await getExerciseProgress(p.id);
  const contracts = await getActiveContracts(p.id);
  const isJulien = p.profileKey === "julien";
  const thoughtContracts = isJulien ? await getActiveThoughtContracts(p.id) : [];
  const activeTasks = await listActiveTasks(p.id);
  const schedules = await listSchedulesForParticipant(p.id);
  const vapidKey = getVapidPublicKey();
  const unlock = canChooseSecondProfile(p.profileChosenAt as Date | null);

  // Pomodoro est un exercice "à utiliser pour passer à l'action" pour tous,
  // sauf pour Sarah où il est classé comme exercice lié à son profil.
  const INDEPENDENT =
    p.profileKey === "sarah" ? new Set(["priorisation"]) : new Set(["pomodoro", "priorisation"]);
  const profileExercises = exercises.filter((e) => !INDEPENDENT.has(e.key));
  const independentExercises = exercises.filter((e) => INDEPENDENT.has(e.key));

  // "testé" = au moins une pratique (core) faite
  const ready = profileExercises.filter((e) => (progress.get(e.key)?.coreCount ?? 0) > 0);
  const pending = profileExercises.filter((e) => (progress.get(e.key)?.coreCount ?? 0) === 0);

  const [pomoCounts] = await db
    .select({
      total: sql<number>`count(*)::int`,
      today: sql<number>`count(*) FILTER (WHERE created_at::date = CURRENT_DATE)::int`,
    })
    .from(exerciseAttempt)
    .where(
      and(
        eq(exerciseAttempt.participantId, p.id),
        eq(exerciseAttempt.moduleKey, "pomodoro"),
        eq(exerciseAttempt.sectionKey, "core"),
      ),
    );
  const isAlex = p.profileKey === "alex";
  const objective = await getInitialObjective(p.id);
  const subObjectives = await getSubObjectives(p.id);

  return (
    <Shell wide>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <Heading>Centre de contrôle{p.label ? ` de ${p.label}` : ""}</Heading>
        <span className="text-xs text-slate-400 font-mono flex-shrink-0">{p.code}</span>
      </div>
      <p className="text-sm text-slate-500 mb-6">
        Profil :{" "}
        {profile ? (
          <ProfileButton
            name={profile.name}
            tagline={profile.tagline}
            description={profile.description}
            accent={profile.accent}
          />
        ) : (
          <strong className="text-slate-700">{p.profileKey}</strong>
        )}
      </p>

      {/* Objectif initial — toujours visible en haut */}
      {objective && (
        <div className="mb-6 rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
          <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-1">Mon objectif</div>
          <p className="text-[15px] leading-relaxed text-slate-800 whitespace-pre-line">{objective}</p>
          {subObjectives.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-[var(--accent)]/20 pt-3">
              {subObjectives.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-start gap-2 text-slate-700">
                    <span className="text-[var(--accent)]">{s.score === 10 ? "✓" : "•"}</span>
                    <span>{s.text}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-500 flex-shrink-0">{s.score}/10</span>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/s/${code}/sous-objectifs`} className="mt-3 inline-block text-xs text-[var(--primary)] underline">
            {subObjectives.length > 0 ? "gérer mes sous-objectifs →" : "voir mes sous-objectifs →"}
          </Link>
        </div>
      )}

      {/* Push notifications opt-in — shown once a reminder is scheduled */}
      {schedules.length > 0 && vapidKey && <PushSetup code={code} vapidKey={vapidKey} />}

      {/* Desktop : les cartes se répartissent sur 2 colonnes (mobile = 1 colonne, inchangé). */}
      <div className="lg:columns-2 lg:gap-6 [&>*]:break-inside-avoid">
      {/* Latest contract — only Alex */}
      {isAlex && contracts.length > 0 && (
        <div className="mb-6">
          <ContractCard
            emotions={contracts[0].emotions}
            taches={contracts[0].taches}
            valeurs={contracts[0].valeurs}
            createdAt={contracts[0].createdAt}
          />
          {contracts.length > 1 && (
            <div className="mt-2 text-xs text-slate-500 text-center">
              {contracts.length} contrats actifs ·{" "}
              <Link href={`/s/${code}/contrats`} className="text-[var(--primary)] underline">
                voir tous
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Latest thought-contract — only Julien */}
      {isJulien && thoughtContracts.length > 0 && (
        <div className="mb-6">
          <ThoughtContractCard
            pensee={thoughtContracts[0].pensee}
            taches={thoughtContracts[0].taches}
            valeurs={thoughtContracts[0].valeurs}
            createdAt={thoughtContracts[0].createdAt}
          />
          {thoughtContracts.length > 1 && (
            <div className="mt-2 text-xs text-slate-500 text-center">
              {thoughtContracts.length} contrats actifs ·{" "}
              <Link href={`/s/${code}/contrats`} className="text-[var(--primary)] underline">
                voir tous
              </Link>
            </div>
          )}
        </div>
      )}

      {/* À découvrir (pas encore testés) */}
      {pending.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-slate-700 mb-1">À découvrir</h2>
          <p className="text-xs text-slate-400 mb-3">Démonstrations à faire une première fois pour comprendre l&apos;exercice.</p>
          <div className="space-y-3">
            {pending.map((e) => (
              <Link
                key={e.key}
                href={`/s/${code}/exercice/${e.key}`}
                className="block rounded-2xl border border-[var(--border)] bg-white overflow-hidden hover:border-slate-400"
              >
                <div className="h-1.5" style={{ background: e.theme }} />
                <div className="p-4">
                  <div className="text-[15px] font-medium text-slate-900">{e.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Nouveau · démonstration à découvrir</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* À pratiquer (testés) */}
      {ready.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-slate-700 mb-1">À pratiquer</h2>
          <p className="text-xs text-slate-400 mb-3">Exercices que tu peux refaire chaque jour pour suivre ta progression.</p>
          <div className="space-y-3">
            {ready.map((e) => {
              const prog = progress.get(e.key);
              return (
                <div
                  key={e.key}
                  className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden hover:border-slate-400 transition"
                >
                  <div className="h-1.5" style={{ background: e.theme }} />
                  <Link
                    href={`/s/${code}/exercice/${e.key}/core`}
                    className="block p-4 hover:bg-slate-50 active:scale-[0.99]"
                  >
                    <div className="flex items-baseline justify-between">
                      <div className="text-[16px] font-medium text-slate-900">{e.title}</div>
                      {e.duration && <div className="text-xs text-slate-500">{e.duration}</div>}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {prog?.coreCount
                        ? `${prog.coreCount} fois · dernière le ${prog.lastAt?.toLocaleDateString("fr-CH", { day: "numeric", month: "short" })}`
                        : "Première pratique"}
                    </div>
                  </Link>
                  {(prog?.coreCount ?? 0) > 0 && (
                    <div className="px-4 py-2 border-t border-[var(--border)] bg-slate-50/50">
                      <Link
                        href={`/s/${code}/historique/${e.key}/${e.key}`}
                        className="text-xs text-slate-500 hover:text-[var(--primary)]"
                      >
                        Voir mes tentatives précédentes →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Exercices indépendants du profil */}
      {independentExercises.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-slate-700 mb-3">Exercices à utiliser pour passer à l&apos;action</h2>
          <div className="space-y-3">
            {independentExercises.map((e) => {
              const prog = progress.get(e.key);
              const tested = (prog?.coreCount ?? 0) > 0;
              const isPomo = e.key === "pomodoro";
              return (
                <div
                  key={e.key}
                  className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden hover:border-slate-400 transition"
                >
                  <div className="h-1.5" style={{ background: e.theme }} />
                  <Link
                    href={tested ? `/s/${code}/exercice/${e.key}/core` : `/s/${code}/exercice/${e.key}`}
                    className="block p-4 hover:bg-slate-50 active:scale-[0.99]"
                  >
                    <div className="flex items-baseline justify-between">
                      <div className="text-[16px] font-medium text-slate-900">{e.title}</div>
                      {e.duration && <div className="text-xs text-slate-500">{e.duration}</div>}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {!tested
                        ? "Nouveau · à découvrir"
                        : isPomo && pomoCounts && pomoCounts.today > 0
                          ? `${pomoCounts.today} aujourd'hui · ${pomoCounts.total} total`
                          : `${prog?.coreCount} fois`}
                    </div>
                  </Link>
                  {tested && (
                    <div className="px-4 py-2 border-t border-[var(--border)] bg-slate-50/50">
                      <Link
                        href={`/s/${code}/historique/${e.key}/${e.key}`}
                        className="text-xs text-slate-500 hover:text-[var(--primary)]"
                      >
                        Voir mes tentatives précédentes →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tasks list — after exercises */}
      {activeTasks.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-slate-700 mb-3">Mes tâches en cours</h2>
          <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
            <div className="h-1.5 bg-[#5B8C6E]" />
            <div className="p-4">
              <ul className="space-y-1.5">
                {activeTasks.slice(0, 8).map((t) => (
                  <li key={t.id} className="flex items-start gap-2 text-[14px] text-slate-700">
                    <span
                      className="inline-block mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0"
                      style={{ background: t.color ?? PRIORITY_COLOR[t.priority] ?? "#94A3B8" }}
                      aria-label={t.priority}
                    />
                    <span className="flex-1">{t.text}</span>
                    <span className="text-xs text-slate-400">{t.priority}</span>
                  </li>
                ))}
                {activeTasks.length > 8 && (
                  <li className="text-xs text-slate-400">… et {activeTasks.length - 8} de plus</li>
                )}
              </ul>
              <Link
                href={`/s/${code}/exercice/priorisation/core`}
                className="inline-block mt-3 text-sm text-[var(--primary)] underline"
              >
                Gérer mes tâches →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Gestion des rappels — sous les tâches */}
      {schedules.length > 0 && (
        <ReminderManager
          code={code}
          reminders={schedules.map((s) => ({
            exerciseKey: s.exerciseKey,
            exerciseTitle: exercises.find((e) => e.key === s.exerciseKey)?.title ?? s.exerciseKey,
            frequency: s.frequency,
            timeOfDay: s.timeOfDay,
            daysOfWeek: s.daysOfWeek,
            description: describeSchedule(s),
          }))}
        />
      )}

      <section className="space-y-2 pt-2 border-t border-[var(--border)]">
        <Link href={`/s/${code}/historique`} className="block text-sm text-[var(--primary)] underline">
          Ma progression
        </Link>
        {unlock.ok ? (
          <Link href={`/s/${code}/profil-second`} className="block text-sm text-[var(--primary)] underline">
            Essayer un autre profil →
          </Link>
        ) : (
          <div className="text-xs text-slate-400">
            Essayer un autre profil — disponible dans {unlock.daysLeft} jour{unlock.daysLeft > 1 ? "s" : ""}
          </div>
        )}
        <LogoutButton code={code} />
      </section>
      </div>
    </Shell>
  );
}
