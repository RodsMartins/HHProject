import Link from "next/link";
import { requireSession } from "@/lib/session";
import { loadAllCustomExercises } from "@/lib/custom-exercises";

export default async function CustomExercisesIndex() {
  await requireSession();
  const rows = await loadAllCustomExercises();
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link href="/admin/content" className="text-sm text-[var(--primary)] hover:underline">
            ← Édition du contenu
          </Link>
          <h1 className="font-serif text-2xl text-slate-900 mt-2">Exercices personnalisés</h1>
        </div>
        <Link
          href="/admin/content/custom/new"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)]"
        >
          + Nouvel exercice
        </Link>
      </div>
      <p className="text-sm text-slate-500 mb-6 max-w-2xl">
        Exercices créés depuis l'admin (en plus des 8 hardcodés). Apparaissent dans les profils sélectionnés. Les identifiants des questions restent figés une fois créés.
      </p>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center text-slate-500">
          Aucun exercice personnalisé. Cliquez sur « + Nouvel exercice ».
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => {
            const spec = r.spec as { title?: string; theme?: string; introItems?: unknown[]; coreItems?: unknown[] };
            return (
              <Link
                key={r.key}
                href={`/admin/content/custom/${r.key}`}
                className="block rounded-2xl border border-[var(--border)] bg-white overflow-hidden hover:border-slate-400"
              >
                <div className="h-1.5" style={{ background: spec.theme ?? "#4A6B7C" }} />
                <div className="p-4 flex items-baseline justify-between">
                  <div>
                    <div className="text-[15px] font-medium text-slate-900">
                      {spec.title ?? r.key}
                      {!r.enabled && <span className="ml-2 text-xs text-amber-600">désactivé</span>}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      <span className="font-mono">{r.key}</span> · Intro {spec.introItems?.length ?? 0} · Pratique {spec.coreItems?.length ?? 0} · Profils : {(r.profileKeys ?? []).join(", ") || "aucun"}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
