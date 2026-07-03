import Link from "next/link";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { surveyInvitation } from "@/lib/schema";
import { and, desc, eq, isNull } from "drizzle-orm";
import { newSurveyToken } from "@/lib/codes";
import { revalidatePath } from "next/cache";
import { CopyLink } from "../participants/CopyLink";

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

export default async function SatisfactionAdminPage() {
  await requireSession();
  const rows = await db
    .select()
    .from(surveyInvitation)
    .orderBy(desc(surveyInvitation.createdAt));
  const publicUrl = process.env.PUBLIC_URL ?? "";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-serif text-2xl text-slate-900">Satisfaction</h1>
          <p className="mt-1 text-sm text-slate-500">
            Liens uniques vers le formulaire d&apos;évaluation du site web (uMARS).
          </p>
        </div>
        <form action={createInvitationAction} className="flex items-center gap-2">
          <input
            name="label"
            placeholder="Libellé optionnel (ex. Marie)"
            className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
          <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)] whitespace-nowrap">
            Générer un nouveau lien
          </button>
        </form>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Libellé</th>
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
              const active = !r.completedAt && !r.revokedAt;
              return (
                <tr key={r.id}>
                  <td>{r.label ?? "—"}</td>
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
                    {r.completedAt ? (
                      <Link
                        href={`/admin/satisfaction/${r.id}`}
                        className="text-[var(--primary)] hover:underline"
                      >
                        Voir les réponses
                      </Link>
                    ) : active ? (
                      <form action={revokeInvitationAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <button className="text-xs text-[var(--error)] hover:underline">
                          Révoquer
                        </button>
                      </form>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-slate-500 py-8">
                  Aucun lien généré. Cliquez sur « Générer un nouveau lien ».
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
