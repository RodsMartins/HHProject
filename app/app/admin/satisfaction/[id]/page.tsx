import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { surveyInvitation, surveyResponse, type SurveyResponse } from "@/lib/schema";
import { eq } from "drizzle-orm";
import {
  SATISFACTION_SECTIONS,
  SATISFACTION_PRELIM,
  type ScaleKey,
  type TextKey,
} from "@/content/satisfaction";
import { computeScores, ScoreCardRow } from "../scores";

export default async function SatisfactionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSession();
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) notFound();

  const invRows = await db
    .select()
    .from(surveyInvitation)
    .where(eq(surveyInvitation.id, id))
    .limit(1);
  const inv = invRows[0];
  if (!inv) notFound();

  const respRows = await db
    .select()
    .from(surveyResponse)
    .where(eq(surveyResponse.invitationId, id))
    .limit(1);
  const r = respRows[0];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/satisfaction" className="text-sm text-[var(--primary)] hover:underline">
          ← Tous les liens
        </Link>
        <h1 className="mt-2 font-serif text-2xl text-slate-900">
          Réponses — {inv.label ?? "sans libellé"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Lien créé le {inv.createdAt?.toISOString().slice(0, 10)}
          {inv.completedAt &&
            ` · complété le ${inv.completedAt.toISOString().slice(0, 16).replace("T", " ")}`}
          {inv.revokedAt && " · révoqué"}
          {inv.archivedAt && " · archivé (exclu de l'agrégation)"}
          {" · "}
          <span className="font-mono text-xs">{inv.token}</span>
        </p>
      </div>

      {!r ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-8 text-center text-slate-500">
          Pas encore de réponse pour ce lien.
        </div>
      ) : (
        <SurveyResults r={r} />
      )}
    </div>
  );
}

function SurveyResults({ r }: { r: SurveyResponse }) {
  const scores = computeScores(r);
  const scaleValue = (k: ScaleKey) => r[k];
  const questionComments = (r.comments ?? {}) as Record<string, string>;
  const textValue: Record<TextKey, string | null> = {
    q7_comment: r.q7Comment,
    q13_comment: r.q13Comment,
    f_comment: r.fComment,
    q21_suggestions: r.q21Suggestions,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-lg text-slate-900 mb-3">Scores uMARS</h2>
        <ScoreCardRow s={scores} />
        <p className="mt-2 text-xs text-slate-400">
          Les sections E (qualité subjective) et F (impact perçu) ne sont pas incluses dans la
          moyenne globale.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="font-serif text-lg text-slate-900 mb-2">Question préliminaire</h2>
        <p className="text-sm text-slate-700">{SATISFACTION_PRELIM.prompt}</p>
        <p className="mt-1 text-sm font-medium text-slate-900">
          {r.prelimUsedSimilar ? "Oui" : "Non"}
        </p>
        {r.prelimUsedSimilar && (
          <div className="mt-3 space-y-3">
            <div>
              <p className="text-sm text-slate-500">{SATISFACTION_PRELIM.functionsPrompt}</p>
              <p className="text-sm text-slate-800 whitespace-pre-line">
                {r.prelimFunctions ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500">{SATISFACTION_PRELIM.helpedPrompt}</p>
              <p className="text-sm text-slate-800 whitespace-pre-line">{r.prelimHelped ?? "—"}</p>
            </div>
          </div>
        )}
      </div>

      {SATISFACTION_SECTIONS.map((s) => (
        <div key={s.id} className="rounded-2xl border border-[var(--border)] bg-white p-4">
          <h2 className="font-serif text-lg text-slate-900 mb-3">{s.title}</h2>
          <div className="space-y-4">
            {s.blocks.map((b) => {
              if (b.kind === "text") {
                const v = textValue[b.key];
                return (
                  <div key={b.key}>
                    <p className="text-sm text-slate-500">{b.prompt}</p>
                    <p className="text-sm text-slate-800 whitespace-pre-line">{v ?? "—"}</p>
                  </div>
                );
              }
              const v = scaleValue(b.key);
              const optionLabel =
                b.kind === "scale" ? b.options.find((o) => o.value === v)?.label : undefined;
              return (
                <div key={b.key}>
                  <p className="text-sm text-slate-500">
                    <span className="font-medium text-slate-700">{b.title}</span> — {b.prompt}
                  </p>
                  <p className="text-sm text-slate-900">
                    <span className="font-medium">{v} / 5</span>
                    {optionLabel && <span className="text-slate-600"> · {optionLabel}</span>}
                  </p>
                  {questionComments[b.key] && (
                    <p className="mt-1 text-sm italic text-slate-700 whitespace-pre-line">
                      💬 {questionComments[b.key]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
