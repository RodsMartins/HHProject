import Link from "next/link";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { participant, pushSubscription, notificationLog } from "@/lib/schema";
import { desc, isNull, isNotNull, sql } from "drizzle-orm";
import { newParticipantCode } from "@/lib/codes";
import { revalidatePath } from "next/cache";
import { CopyLink } from "./CopyLink";

async function createParticipantAction(formData: FormData) {
  "use server";
  await requireSession();
  const label = String(formData.get("label") ?? "").trim() || null;
  for (let i = 0; i < 5; i++) {
    const code = newParticipantCode();
    try {
      await db.insert(participant).values({ code, label });
      revalidatePath("/admin/participants");
      return;
    } catch {
      // collision; retry
    }
  }
  throw new Error("could not generate unique code");
}

export default async function ParticipantsPage({
  searchParams,
}: {
  searchParams: Promise<{ archived?: string }>;
}) {
  await requireSession();
  const { archived } = await searchParams;
  const showArchived = archived === "1";
  const rows = await db
    .select()
    .from(participant)
    .where(showArchived ? isNotNull(participant.archivedAt) : isNull(participant.archivedAt))
    .orderBy(desc(participant.createdAt));
  const publicUrl = process.env.PUBLIC_URL ?? "";

  // Push device counts per participant
  const pushRows = await db
    .select({ pid: pushSubscription.participantId, n: sql<number>`count(*)::int` })
    .from(pushSubscription)
    .groupBy(pushSubscription.participantId);
  const pushByP = new Map(pushRows.map((r) => [r.pid, r.n] as const));
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-serif text-2xl text-slate-900">
            {showArchived ? "Participants archivés" : "Participants"}
          </h1>
          <div className="mt-1 text-sm">
            {showArchived ? (
              <Link href="/admin/participants" className="text-[var(--primary)] hover:underline">← Voir les actifs</Link>
            ) : (
              <Link href="/admin/participants?archived=1" className="text-slate-500 hover:text-[var(--primary)] hover:underline">
                Voir les archivés →
              </Link>
            )}
          </div>
        </div>
        {!showArchived && (
          <form action={createParticipantAction} className="flex items-center gap-2">
            <input
              name="label"
              placeholder="Étiquette optionnelle"
              className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            />
            <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)]">
              + Nouveau
            </button>
          </form>
        )}
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Étiquette</th>
              <th>Profil</th>
              <th>Baseline</th>
              <th>🔔</th>
              <th>Créé</th>
              <th>Dernière activité</th>
              <th>Lien</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const link = `${publicUrl}/s/${r.code}`;
              const pushN = pushByP.get(r.id) ?? 0;
              return (
                <tr key={r.id}>
                  <td>
                    <Link href={`/admin/participants/${r.id}`} className="text-[var(--primary)] hover:underline font-mono">
                      {r.code}
                    </Link>
                  </td>
                  <td>{r.label ?? "—"}</td>
                  <td>{r.profileKey ?? "—"}</td>
                  <td>{r.baselineDoneAt ? "✓" : "—"}</td>
                  <td title={pushN > 0 ? `${pushN} appareil(s)` : "Pas de notification activée"}>
                    {pushN > 0 ? `🔔 ${pushN}` : "—"}
                  </td>
                  <td>{r.createdAt?.toISOString().slice(0, 10)}</td>
                  <td>{r.lastSeenAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                  <td>
                    <CopyLink url={link} />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center text-slate-500 py-8">
                  {showArchived ? "Aucun participant archivé." : "Aucun participant. Cliquez sur « + Nouveau »."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
