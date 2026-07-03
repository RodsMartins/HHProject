import type { SurveyResponse } from "@/lib/schema";

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const fmt = (n: number) => n.toFixed(2).replace(".", ",");

export type UmarsScores = { A: number; B: number; C: number; D: number; global: number };

export function computeScores(r: SurveyResponse): UmarsScores {
  const A = mean([r.q1, r.q2, r.q3, r.q4, r.q5]);
  const B = mean([r.q6, r.q7, r.q8, r.q9]);
  const C = mean([r.q10, r.q11, r.q12]);
  const D = mean([r.q13, r.q14, r.q15, r.q16]);
  return { A, B, C, D, global: (A + B + C + D) / 4 };
}

export function ScoreCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 font-serif text-2xl text-slate-900">
        {fmt(value)}
        <span className="text-sm text-slate-400"> / 5</span>
      </div>
      {hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}

export function ScoreCardRow({ s, hintPrefix }: { s: UmarsScores; hintPrefix?: string }) {
  const p = hintPrefix ? `${hintPrefix} ` : "";
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      <ScoreCard label="A — Engagement" value={s.A} hint={`${p}moyenne q1–q5`} />
      <ScoreCard label="B — Fonctionnalité" value={s.B} hint={`${p}moyenne q6–q9`} />
      <ScoreCard label="C — Esthétique" value={s.C} hint={`${p}moyenne q10–q12`} />
      <ScoreCard label="D — Information" value={s.D} hint={`${p}moyenne q13–q16`} />
      <ScoreCard label="Qualité globale" value={s.global} hint="(A+B+C+D) / 4" />
    </div>
  );
}
