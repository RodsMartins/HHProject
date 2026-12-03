import { notFound, redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { participant, participantSession, response, exerciseAttempt, eventLog } from "@/lib/schema";
import { desc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { newParticipantCode } from "@/lib/codes";
import { hashPassword } from "@/lib/password";
import { ConfirmDelete } from "./ConfirmDelete";
import { listSchedulesForParticipant, describeSchedule } from "@/lib/schedule";
import { defaultExercises } from "@/lib/resolve-content";
import { getParticipantNotifStatus, listNotifLog } from "@/lib/notifications";

async function updateParticipantAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const label = String(formData.get("label") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  await db.update(participant).set({ label, notes }).where(eq(participant.id, id));
  revalidatePath(`/admin/participants/${id}`);
}

async function archiveAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  await db.update(participant).set({ archivedAt: sql`now()` }).where(eq(participant.id, id));
  revalidatePath(`/admin/participants/${id}`);
  revalidatePath("/admin/participants");
}

async function restoreAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  await db.update(participant).set({ archivedAt: null }).where(eq(participant.id, id));
  revalidatePath(`/admin/participants/${id}`);
  revalidatePath("/admin/participants");
}

async function resetPasswordAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const temp = String(formData.get("temp") ?? "").trim();
  if (temp.length < 8) throw new Error("Mot de passe temporaire trop court (min 8).");
  const hash = await hashPassword(temp);
  await db
    .update(participant)
    .set({ passwordHash: hash, mustChangePassword: true })
    .where(eq(participant.id, id));
  // Révoque toutes les sessions existantes (sinon une session volée reste valide et peut fixer le nouveau mot de passe).
  await db.delete(participantSession).where(eq(participantSession.participantId, id));
  revalidatePath(`/admin/participants/${id}`);
}

async function regenerateCodeAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  for (let i = 0; i < 5; i++) {
    const newCode = newParticipantCode();
    try {
      await db.update(participant).set({ code: newCode }).where(eq(participant.id, id));
      await db.delete(participantSession).where(eq(participantSession.participantId, id));
      revalidatePath(`/admin/participants/${id}`);
      revalidatePath("/admin/participants");
      return;
    } catch {
      // collision retry
    }
  }
  throw new Error("could not regenerate code");
}

async function deleteAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const confirmText = String(formData.get("confirm") ?? "");
  if (confirmText !== "SUPPRIMER") throw new Error("confirmation required");
  await db.delete(participant).where(eq(participant.id, id));
  redirect("/admin/participants");
}

export default async function ParticipantDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSession();
  const { id } = await params;
  const rows = await db.select().from(participant).where(eq(participant.id, id)).limit(1);
  const p = rows[0];
  if (!p) notFound();
  const [responses, attempts, events, schedules, notifStatus, notifLog] = await Promise.all([
    db.select().from(response).where(eq(response.participantId, p.id)).orderBy(desc(response.createdAt)),
    db.select().from(exerciseAttempt).where(eq(exerciseAttempt.participantId, p.id)).orderBy(desc(exerciseAttempt.createdAt)),
    db.select().from(eventLog).where(eq(eventLog.participantId, p.id)).orderBy(desc(eventLog.createdAt)).limit(100),
    listSchedulesForParticipant(p.id),
    getParticipantNotifStatus(p.id),
    listNotifLog(p.id),
  ]);
  const publicUrl = process.env.PUBLIC_URL ?? "";
  const isArchived = !!p.archivedAt;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-serif text-2xl text-slate-900">
            {p.label ?? "—"} <span className="text-slate-400 font-mono text-base">({p.code})</span>
            {isArchived && (
              <span className="ml-2 inline-block rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">archivé</span>
            )}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Profil : <strong>{p.profileKey ?? "—"}</strong> · Baseline :{" "}
            {p.baselineDoneAt ? p.baselineDoneAt.toISOString().slice(0, 16).replace("T", " ") : "—"} · Dernière activité :{" "}
            {p.lastSeenAt?.toISOString().slice(0, 16).replace("T", " ")}
          </p>
        </div>
        <a
          href={`${publicUrl}/s/${p.code}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-[var(--primary)] hover:underline"
        >
          Ouvrir le lien étudiant ↗
        </a>
      </div>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Modifier</h2>
        <form action={updateParticipantAction} className="space-y-3">
          <input type="hidden" name="id" value={p.id} />
          <div>
            <label className="block text-xs text-slate-500 mb-1">Prénom</label>
            <input
              name="label"
              defaultValue={p.label ?? ""}
              placeholder="Ex : Marie"
              className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Notes privées (pas vues par le participant)</label>
            <textarea
              name="notes"
              defaultValue={p.notes ?? ""}
              rows={3}
              className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>
          <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)]">
            Enregistrer
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Mot de passe</h2>
        <p className="text-sm text-slate-600 mb-3">
          Statut :{" "}
          {p.passwordHash
            ? p.mustChangePassword
              ? "⏳ réinitialisé — le participant devra le changer à sa prochaine connexion"
              : "✅ mot de passe défini par le participant"
            : "❌ pas encore créé (le participant le créera à sa 1re connexion)"}
        </p>
        <form action={resetPasswordAction} className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="id" value={p.id} />
          <div>
            <label className="block text-xs text-slate-500 mb-1">Mot de passe temporaire (à transmettre)</label>
            <input
              name="temp"
              minLength={8}
              required
              placeholder="min. 8 caractères"
              className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>
          <button className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 text-sm hover:bg-slate-50">
            Réinitialiser le mot de passe
          </button>
        </form>
        <p className="text-xs text-slate-500 mt-2">
          Le participant se connectera avec ce mot de passe temporaire, puis devra en choisir un nouveau.
        </p>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Actions</h2>
        <div className="flex flex-wrap gap-2">
          {!isArchived && (
            <form action={archiveAction}>
              <input type="hidden" name="id" value={p.id} />
              <button className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 text-sm hover:bg-slate-50">
                Archiver
              </button>
            </form>
          )}
          {isArchived && (
            <form action={restoreAction}>
              <input type="hidden" name="id" value={p.id} />
              <button className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 text-sm hover:bg-slate-50">
                Désarchiver
              </button>
            </form>
          )}
          <form action={regenerateCodeAction}>
            <input type="hidden" name="id" value={p.id} />
            <button className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-4 text-sm hover:bg-slate-50">
              Régénérer le code
            </button>
          </form>
          <ConfirmDelete id={p.id} deleteAction={deleteAction} />
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Archiver : cache de la liste active, garde les données (incluses dans les exports CSV).
          Régénérer : ancien lien invalide, nouveau lien à renvoyer au participant.
          Supprimer : irréversible, efface participant + toutes ses réponses.
        </p>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Notifications</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <div className="text-xs text-slate-500">Notifications push</div>
            <div className="font-medium">
              {notifStatus.hasPush ? `✅ activées (${notifStatus.deviceCount} appareil${notifStatus.deviceCount > 1 ? "s" : ""})` : "❌ aucune"}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Dernier rappel envoyé</div>
            <div className="font-medium">
              {notifStatus.lastNotifAt ? notifStatus.lastNotifAt.toLocaleString("fr-CH", { dateStyle: "short", timeStyle: "short" }) : "—"}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Dernier rappel cliqué ?</div>
            <div className="font-medium">
              {notifStatus.lastNotifClickedAt
                ? `✅ ${notifStatus.lastNotifClickedAt.toLocaleString("fr-CH", { dateStyle: "short", timeStyle: "short" })}`
                : notifStatus.lastNotifAt
                  ? "❌ non cliqué"
                  : "—"}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Activité après dernier rappel</div>
            <div className="font-medium">
              {notifStatus.lastNotifAt
                ? notifStatus.activityAfterLastNotif
                  ? "✅ a pratiqué"
                  : "❌ pas d'activité"
                : "—"}
            </div>
          </div>
        </div>
        {notifStatus.lastNotifStatus === "no_device" && (
          <p className="mt-3 text-xs text-amber-700">
            ⚠️ Dernier rappel non envoyé : aucun appareil. À relancer via WhatsApp.
          </p>
        )}
        {notifLog.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-xs text-[var(--primary)]">Historique des rappels ({notifLog.length})</summary>
            <table className="adm-table mt-2">
              <thead><tr><th>Date</th><th>Exercice</th><th>Statut</th><th>Cliqué</th></tr></thead>
              <tbody>
                {notifLog.map((n) => (
                  <tr key={n.id}>
                    <td className="font-mono text-xs">{n.sentAt?.toLocaleString("fr-CH", { dateStyle: "short", timeStyle: "short" })}</td>
                    <td>{defaultExercises[n.exerciseKey ?? ""]?.title ?? n.exerciseKey}</td>
                    <td>
                      {n.status === "no_device" ? "📵 pas d'appareil" : n.status === "failed" ? "❌ échec" : n.delivered ? "✅ envoyé" : "envoyé"}
                    </td>
                    <td>{n.clickedAt ? "✅" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </section>

      {schedules.length > 0 && (
        <Section title={`Rappels programmés (${schedules.length})`}>
          <table className="adm-table">
            <thead><tr><th>Exercice</th><th>Fréquence</th><th>Heure</th><th>Description</th></tr></thead>
            <tbody>
              {schedules.map((s) => (
                <tr key={s.id}>
                  <td>{defaultExercises[s.exerciseKey]?.title ?? s.exerciseKey}</td>
                  <td>{s.frequency}</td>
                  <td className="font-mono">{s.timeOfDay}</td>
                  <td className="text-slate-600">{describeSchedule(s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      <Section title={`Exercices (${attempts.length})`}>
        <table className="adm-table">
          <thead><tr><th>Quand</th><th>Module</th><th>Exercice</th><th>Payload</th></tr></thead>
          <tbody>
            {attempts.map((a) => (
              <tr key={a.id}>
                <td className="font-mono text-xs">{a.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                <td>{a.moduleKey}</td>
                <td>{a.exerciseKey}</td>
                <td><pre className="max-w-2xl whitespace-pre-wrap text-xs text-slate-600">{JSON.stringify(a.payload, null, 2)}</pre></td>
              </tr>
            ))}
            {attempts.length === 0 && <tr><td colSpan={4} className="text-center text-slate-500 py-6">Aucun exercice.</td></tr>}
          </tbody>
        </table>
      </Section>

      <Section title={`Réponses (${responses.length})`}>
        <table className="adm-table">
          <thead><tr><th>Quand</th><th>Question</th><th>Module</th><th>Tentative</th><th>Réponse</th></tr></thead>
          <tbody>
            {responses.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                <td>{r.questionKey}</td>
                <td>{r.moduleKey ?? "—"}</td>
                <td>{r.attemptN}</td>
                <td><pre className="max-w-xl whitespace-pre-wrap text-xs text-slate-600">{JSON.stringify(r.answer)}</pre></td>
              </tr>
            ))}
            {responses.length === 0 && <tr><td colSpan={5} className="text-center text-slate-500 py-6">Aucune réponse.</td></tr>}
          </tbody>
        </table>
      </Section>

      {events.length > 0 && (
        <Section title={`Événements (${events.length})`}>
          <table className="adm-table">
            <thead><tr><th>Quand</th><th>Type</th><th>Meta</th></tr></thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="font-mono text-xs">{e.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                  <td>{e.kind}</td>
                  <td><pre className="text-xs text-slate-600">{JSON.stringify(e.meta)}</pre></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-sm font-medium text-slate-700 mb-2">{title}</h2>
      <div className="rounded-2xl border border-[var(--border)] bg-white overflow-x-auto">{children}</div>
    </section>
  );
}
