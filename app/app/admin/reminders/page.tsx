import Link from "next/link";
import { listRemindersForDate, describeSchedule } from "@/lib/schedule";
import { defaultExercises } from "@/lib/resolve-content";
import { db } from "@/lib/db";
import { notificationLog } from "@/lib/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function RemindersPage() {
  const today = new Date();
  const reminders = await listRemindersForDate(today);
  const dateLabel = today.toLocaleDateString("fr-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todaysLogs = await db
    .select()
    .from(notificationLog)
    .where(eq(notificationLog.forDate, dayStart));
  const logBySchedule = new Map(todaysLogs.filter((l) => l.scheduleId).map((l) => [l.scheduleId!, l] as const));

  return (
    <div>
      <h1 className="font-serif text-2xl text-slate-900 mb-1">Rappels du jour</h1>
      <p className="text-sm text-slate-500 mb-2">{dateLabel}</p>
      <p className="text-xs text-slate-400 mb-6 max-w-2xl">
        Les rappels avec notifications activées (🔔) sont envoyés automatiquement à l&apos;heure prévue. Ceux sans appareil (📵) sont à relancer manuellement via WhatsApp.
      </p>

      {reminders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center text-slate-500">
          Aucun rappel programmé pour aujourd&apos;hui.
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Heure</th>
                <th>Participant</th>
                <th>Exercice</th>
                <th>Fréquence</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {reminders.map((r) => {
                const ex = defaultExercises[r.schedule.exerciseKey];
                const log = logBySchedule.get(r.schedule.id);
                let statusCell: string;
                if (!log) statusCell = "⏳ à venir";
                else if (log.status === "no_device") statusCell = "📵 pas d'appareil — WhatsApp";
                else if (log.clickedAt) statusCell = "✅ cliqué";
                else if (log.delivered) statusCell = "📨 envoyé, pas cliqué";
                else statusCell = "❌ échec d'envoi";
                return (
                  <tr key={r.schedule.id}>
                    <td className="font-mono">{r.schedule.timeOfDay}</td>
                    <td>
                      <Link href={`/admin/participants/${r.participantId}`} className="text-[var(--primary)] hover:underline">
                        <span className="font-mono">{r.participantCode}</span>
                        {r.participantLabel && <span className="ml-2 text-slate-600">{r.participantLabel}</span>}
                      </Link>
                    </td>
                    <td>{ex?.title ?? r.schedule.exerciseKey}</td>
                    <td className="text-slate-600">{describeSchedule(r.schedule)}</td>
                    <td>{statusCell}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
