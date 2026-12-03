import Link from "next/link";
import { listAllSchedules, describeSchedule } from "@/lib/schedule";
import { defaultExercises } from "@/lib/resolve-content";
import { getVapidPublicKey } from "@/lib/push";
import { getSession, requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { adminPushSubscription } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { AdminPushSetup } from "./AdminPushSetup";
import { AdminDevices } from "./AdminDevices";

export const dynamic = "force-dynamic";

function deviceLabel(ua: string | null): string {
  const u = ua ?? "";
  let os = "Appareil";
  if (/iphone|ipad|ipod/i.test(u)) os = "iPhone/iPad";
  else if (/android/i.test(u)) os = "Android";
  else if (/windows/i.test(u)) os = "Windows";
  else if (/macintosh|mac os/i.test(u)) os = "Mac";
  else if (/linux/i.test(u)) os = "Linux";
  let br = "";
  if (/edg/i.test(u)) br = "Edge";
  else if (/chrome|crios/i.test(u)) br = "Chrome";
  else if (/firefox|fxios/i.test(u)) br = "Firefox";
  else if (/safari/i.test(u)) br = "Safari";
  return br ? `${os} · ${br}` : os;
}

export default async function RemindersPage() {
  await requireSession();
  const schedules = await listAllSchedules();
  const vapidKey = getVapidPublicKey();
  const session = await getSession();
  const subs = session
    ? await db.select().from(adminPushSubscription).where(eq(adminPushSubscription.adminUserId, session.id))
    : [];
  const devices = subs.map((s) => ({
    id: s.id,
    label: deviceLabel(s.userAgent),
    createdAt: s.createdAt ? s.createdAt.toISOString() : null,
  }));

  return (
    <div>
      <h1 className="font-serif text-2xl text-slate-900 mb-1">Rappels des participants</h1>
      <p className="text-sm text-slate-500 mb-4 max-w-2xl">
        Liste des rappels fixés par les participants. Les rappels ne sont pas envoyés automatiquement —
        à toi de les relancer (par message). Renseigne le prénom de chaque participant depuis sa fiche
        pour t&apos;y retrouver.
      </p>

      {vapidKey && (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-4 mb-6">
          <div className="text-sm font-medium text-slate-700 mb-2">Notifications</div>
          <p className="text-xs text-slate-500 mb-3">
            Active les notifications sur ton téléphone pour être alerté·e dès qu&apos;un participant fixe un rappel.
          </p>
          <AdminPushSetup vapidKey={vapidKey} />
          <AdminDevices devices={devices} />
        </div>
      )}

      {schedules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center text-slate-500">
          Aucun rappel fixé pour l&apos;instant.
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Exercice</th>
                <th>Quand</th>
                <th>Fixé le</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => {
                const ex = defaultExercises[s.exerciseKey];
                return (
                  <tr key={s.id}>
                    <td>
                      <Link href={`/admin/participants/${s.participantId}`} className="text-[var(--primary)] hover:underline">
                        {s.participantLabel ? (
                          <span className="text-slate-700">{s.participantLabel}</span>
                        ) : (
                          <span className="text-amber-700">sans prénom</span>
                        )}
                        <span className="ml-2 font-mono text-xs text-slate-400">{s.participantCode}</span>
                      </Link>
                    </td>
                    <td>{ex?.title ?? s.exerciseKey}</td>
                    <td className="text-slate-600">{describeSchedule(s)}</td>
                    <td className="font-mono text-xs text-slate-400">
                      {s.createdAt?.toLocaleDateString("fr-CH", { day: "numeric", month: "short" })}
                    </td>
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
