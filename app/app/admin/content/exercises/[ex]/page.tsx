import Link from "next/link";
import { requireSession } from "@/lib/session";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { defaultExercises, getResolvedExercise } from "@/lib/resolve-content";
import { getSession } from "@/lib/session";
import { parseOverrideForm, saveOverridesBatch } from "@/lib/save-overrides";
import { OverrideField } from "@/components/admin/OverrideField";
import { ItemEditor } from "../../ItemEditor";

async function saveExercise(formData: FormData) {
  "use server";
  await requireSession();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const exKey = String(formData.get("_exerciseKey") ?? "");
  const inputs = parseOverrideForm(formData);
  await saveOverridesBatch(inputs, s.id);
  revalidatePath("/", "layout");
  redirect(`/admin/content/exercises/${exKey}?saved=1`);
}

export default async function ExerciseEditor({
  params,
  searchParams,
}: {
  params: Promise<{ ex: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireSession();
  const { ex } = await params;
  const { saved } = await searchParams;
  const exercise = await getResolvedExercise(ex);
  if (!exercise) notFound();
  const def = defaultExercises[ex];
  if (!def) notFound();

  return (
    <div>
      <Link href="/admin/content" className="text-sm text-[var(--primary)] hover:underline">
        ← Édition du contenu
      </Link>
      <h1 className="font-serif text-2xl text-slate-900 mt-2 mb-4">{exercise.title}</h1>
      {saved && <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-2 text-sm text-green-800">Enregistré.</div>}
      <form action={saveExercise} className="space-y-4 max-w-3xl">
        <input type="hidden" name="_exerciseKey" value={exercise.key} />

        <div className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
          <div className="h-1.5" style={{ background: exercise.theme }} />
          <div className="p-4">
            <div className="text-xs uppercase tracking-wide text-slate-400 mb-2 font-mono">exercice · {exercise.key}</div>
            <OverrideField scope="exercise" scopeKey={exercise.key} field="title" label="Titre" defaultValue={def.title} currentValue={exercise.title} />
            <OverrideField scope="exercise" scopeKey={exercise.key} field="duration" label="Durée (texte court)" defaultValue={def.duration ?? ""} currentValue={exercise.duration ?? ""} />
            <OverrideField scope="exercise" scopeKey={exercise.key} field="objective" label="Objectif" defaultValue={def.objective} currentValue={exercise.objective} rows={4} />
            <OverrideField scope="exercise" scopeKey={exercise.key} field="rationale" label="En quoi ça aide" defaultValue={def.rationale} currentValue={exercise.rationale} rows={4} />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
          <h3 className="text-sm font-medium text-slate-700 mb-3">
            Items d'introduction (vue première fois)
          </h3>
          <div className="space-y-4 pl-2 border-l-2 border-slate-100">
            {exercise.introItems.map((it, i) => (
              <ItemEditor
                key={it.key}
                item={it}
                defaultItem={def.introItems[i]}
                scopeKey={`${exercise.key}.intro.${it.key}`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
          <h3 className="text-sm font-medium text-slate-700 mb-3">
            Items de pratique (répétés chaque fois)
          </h3>
          <div className="space-y-4 pl-2 border-l-2 border-slate-100">
            {exercise.coreItems.map((it, i) => (
              <ItemEditor
                key={it.key}
                item={it}
                defaultItem={def.coreItems[i]}
                scopeKey={`${exercise.key}.core.${it.key}`}
              />
            ))}
          </div>
        </div>

        <div className="sticky bottom-4 bg-[var(--bg)]/95 backdrop-blur py-3 -mx-1 px-1">
          <button className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] shadow-lg">
            Enregistrer tout l'exercice
          </button>
        </div>
      </form>
    </div>
  );
}
