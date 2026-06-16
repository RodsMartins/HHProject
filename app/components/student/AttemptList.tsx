import type { AttemptSummary } from "@/lib/progression";

function fmtDate(d: Date): string {
  return d.toLocaleDateString("fr-CH", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AttemptList({ summaries }: { summaries: AttemptSummary[] }) {
  if (summaries.length === 0) {
    return <p className="text-sm text-slate-500">Aucune tentative précédente. Faites cet exercice une première fois.</p>;
  }
  return (
    <ol className="space-y-3">
      {summaries.map((s, i) => (
        <li key={i} className="rounded-xl border border-[var(--border)] bg-white p-4">
          <div className="flex items-baseline justify-between mb-2">
            <div className="text-sm font-medium text-slate-900">
              Tentative #{summaries.length - i}
            </div>
            <div className="text-xs text-slate-500">{fmtDate(s.createdAt)}</div>
          </div>
          {s.likert.length > 0 && (
            <div className="space-y-1.5 mb-2">
              {s.likert.map((l) => (
                <div key={l.key}>
                  <div className="text-xs text-slate-600 mb-1 truncate">{l.prompt}</div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-[var(--primary)]"
                        style={{ width: `${(l.value / l.max) * 100}%` }}
                      />
                    </div>
                    <div className="text-xs font-mono text-slate-700 w-8 text-right">
                      {l.value}/{l.max}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {s.radio.length > 0 && (
            <ul className="text-xs text-slate-600 list-disc pl-5 mb-2">
              {s.radio.map((r) => (
                <li key={r.key}>
                  <span className="text-slate-400">{r.prompt} →</span> {r.label}
                </li>
              ))}
            </ul>
          )}
          {s.texts.length > 0 && (
            <div className="space-y-2 mb-2">
              {s.texts.map((t) => (
                <div key={t.key}>
                  <div className="text-xs text-slate-400 mb-0.5">{t.prompt}</div>
                  <p className="text-[13px] italic text-slate-700 whitespace-pre-line">« {t.value} »</p>
                </div>
              ))}
            </div>
          )}
          {s.checkboxCount > 0 && (
            <div className="text-xs text-slate-500">
              {s.checkboxCount} question{s.checkboxCount > 1 ? "s" : ""} à choix
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
