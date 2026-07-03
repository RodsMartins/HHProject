import Link from "next/link";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { surveyInvitation, surveyResponse } from "@/lib/schema";
import { and, desc, eq, isNull, isNotNull } from "drizzle-orm";
import { newSurveyToken } from "@/lib/codes";
import { revalidatePath } from "next/cache";
import { CopyLink } from "../participants/CopyLink";
import { SATISFACTION_SECTIONS, type ScaleKey } from "@/content/satisfaction";
import { computeScores, mean, fmt, ScoreCardRow } from "./scores";

async function createInvitationAction(formData: FormData) {
  "use server";
  await requireSession();
  const label = String(formData.get("label") ?? "").trim() || null;
  for (let i = 0; i < 5; i++) {
    const token = newSurveyToken();
    try {
      await db.insert(surveyInvitation).values({ token, label });
      revalidatePath("/admin/satisfaction");
      return;
    } catch {
      // collision ; on réessaie
    }
  }
  throw new Error("could not generate unique token");
}

async function revokeInvitationAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await db
    .update(surveyInvitation)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(surveyInvitation.id, id),
        isNull(surveyInvitation.completedAt),
        isNull(surveyInvitation.revokedAt)
      )
    );
  revalidatePath("/admin/satisfaction");
}

async function archiveInvitationAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await db
    .update(surveyInvitation)
    .set({ archivedAt: new Date() })
    .where(and(eq(surveyInvitation.id, id), isNull(surveyInvitation.archivedAt)));
  revalidatePath("/admin/satisfaction");
}

async function unarchiveInvitationAction(formData: FormData) {
  "use server";
  await requireSession();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await db
    .update(surveyInvitation)
    .set({ archivedAt: null })
    .where(eq(surveyInvitation.id, id));
  revalidatePath("/admin/satisfaction");
}

function StatusBadge({ inv }: { inv: { completedAt: Date | null; revokedAt: Date | null } }) {
  if (inv.revokedAt)
    return (
      <span className="inline-block rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
        révoqué
      </span>
    );
  if (inv.completedAt)
    return (
      <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
        complété
      </span>
    );
  return (
    <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
      en attente
    </span>
  );
}

export default async function SatisfactionAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ archived?: string }>;
}) {
  await requireSession();
  const { archived } = await searchParams;
  const showArchived = archived === "1";

  const rows = await db
    .select()
    .from(surveyInvitation)
    .where(
      showArchived ? isNotNull(surveyInvitation.archivedAt) : isNull(surveyInvitation.archivedAt)
    )
    .orderBy(desc(surveyInvitation.createdAt));
  const publicUrl = process.env.PUBLIC_URL ?? "";

  // Agrégation : toutes les réponses des liens NON archivés
  const respRows = await db
    .select({ r: surveyResponse })
    .from(surveyResponse)
    .innerJoin(surveyInvitation, eq(surveyResponse.invitationId, surveyInvitation.id))
    .where(isNull(surveyInvitation.archivedAt));
  const responses = respRows.map((x) => x.r);
  const perResponse = responses.map(computeScores);
  const agg =
    perResponse.length > 0
      ? {
          A: mean(perResponse.map((s) => s.A)),
          B: mean(perResponse.map((s) => s.B)),
          C: mean(perResponse.map((s) => s.C)),
          D: mean(perResponse.map((s) => s.D)),
          global: mean(perResponse.map((s) => s.global)),
        }
      : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-slate-900">
            {showArchived ? "Satisfaction — liens archivés" : "Satisfaction"}
          </h1>
          <div className="mt-1 text-sm">
            {showArchived ? (
              <Link href="/admin/satisfaction" className="text-[var(--primary)] hover:underline">
                ← Voir les actifs
              </Link>
            ) : (
              <Link
                href="/admin/satisfaction?archived=1"
                className="text-slate-500 hover:text-[var(--primary)] hover:underline"
              >
                Voir les archivés →
              </Link>
            )}
          </div>
        </div>
        {!showArchived && (
          <form action={createInvitationAction} className="flex items-center gap-2">
            <input
              name="label"
              placeholder="Nom du/de la participant·e"
              className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            />
            <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)] whitespace-nowrap">
              Générer un nouveau lien
            </button>
          </form>
        )}
      </div>

      {!showArchived && (
        <div>
          <h2 className="font-serif text-lg text-slate-900 mb-3">
            Agrégation — {responses.length}{" "}
            {responses.length > 1 ? "réponses non archivées" : "réponse non archivée"}
          </h2>
          {agg ? (
            <>
              <ScoreCardRow s={agg} />
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-[var(--primary)]">
                  Moyennes par question
                </summary>
                <div className="mt-2 rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Section</th>
                        <th>Question</th>
                        <th>Moyenne</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SATISFACTION_SECTIONS.flatMap((s) =>
                        s.blocks
                          .filter((b) => b.kind !== "text")
                          .map((b) => {
                            const key = b.key as ScaleKey;
                            return (
                              <tr key={key}>
                                <td className="text-slate-500">{s.title}</td>
                                <td>
                                  <span className="font-mono text-xs text-slate-400">{key}</span>{" "}
                                  {"title" in b ? b.title : ""}
                                </td>
                                <td className="font-medium">
                                  {fmt(mean(responses.map((r) => r[key])))} / 5
                                </td>
                              </tr>
                            );
                          })
                      )}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              Aucune réponse complétée pour l&apos;instant — les scores agrégés apparaîtront ici.
            </p>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Nom / libellé</th>
              <th>Lien</th>
              <th>Créé</th>
              <th>Statut</th>
              <th>Complété le</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const url = `${publicUrl}/satisfaction/${r.token}`;
              const pending = !r.completedAt && !r.revokedAt;
              return (
                <tr key={r.id}>
                  <td>
                    {r.completedAt ? (
                      <Link
                        href={`/admin/satisfaction/${r.id}`}
                        className="text-[var(--primary)] hover:underline"
                      >
                        {r.label ?? "sans libellé"}
                      </Link>
                    ) : (
                      (r.label ?? "—")
                    )}
                  </td>
                  <td>
                    <CopyLink url={url} />
                  </td>
                  <td>{r.createdAt?.toISOString().slice(0, 10)}</td>
                  <td>
                    <StatusBadge inv={r} />
                  </td>
                  <td>
                    {r.completedAt
                      ? r.completedAt.toISOString().slice(0, 16).replace("T", " ")
                      : "—"}
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      {r.completedAt && (
                        <Link
                          href={`/admin/satisfaction/${r.id}`}
                          className="text-xs text-[var(--primary)] hover:underline"
                        >
                          Voir les réponses
                        </Link>
                      )}
                      {pending && !showArchived && (
                        <form action={revokeInvitationAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className="text-xs text-[var(--error)] hover:underline">
                            Révoquer
                          </button>
                        </form>
                      )}
                      {showArchived ? (
                        <form action={unarchiveInvitationAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className="text-xs text-slate-500 hover:underline">
                            Désarchiver
                          </button>
                        </form>
                      ) : (
                        <form action={archiveInvitationAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className="text-xs text-slate-500 hover:underline">
                            Archiver
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-slate-500 py-8">
                  {showArchived
                    ? "Aucun lien archivé."
                    : "Aucun lien généré. Cliquez sur « Générer un nouveau lien »."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
