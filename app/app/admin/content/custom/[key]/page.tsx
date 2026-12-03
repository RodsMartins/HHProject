import Link from "next/link";
import { requireSession } from "@/lib/session";
import { notFound } from "next/navigation";
import { getCustomExerciseByKey } from "@/lib/custom-exercises";
import { CustomExerciseForm } from "@/components/admin/CustomExerciseForm";

export default async function EditCustomExercise({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  await requireSession();
  const { key } = await params;
  if (key === "new") {
    // /custom/new handled by separate route — defensive
    return null;
  }
  const row = await getCustomExerciseByKey(key);
  if (!row) notFound();
  const spec = row.spec as {
    title: string;
    theme: string;
    duration?: string;
    objective: string;
    rationale: string;
    introItems: unknown[];
    coreItems: unknown[];
    featuredForHome?: boolean;
  };
  return (
    <div>
      <Link href="/admin/content/custom" className="text-sm text-[var(--primary)] hover:underline">
        ← Exercices personnalisés
      </Link>
      <h1 className="font-serif text-2xl text-slate-900 mt-2 mb-4">Modifier : {spec.title ?? row.key}</h1>
      <CustomExerciseForm
        isEdit
        initialKey={row.key}
        initialSpec={{
          title: spec.title ?? "",
          theme: spec.theme ?? "#4A6B7C",
          duration: spec.duration ?? "",
          objective: spec.objective ?? "",
          rationale: spec.rationale ?? "",
          introItems: spec.introItems as never,
          coreItems: spec.coreItems as never,
          featuredForHome: spec.featuredForHome ?? true,
        }}
        initialProfileKeys={row.profileKeys ?? []}
        initialFeatured={row.featured ?? true}
        initialEnabled={row.enabled ?? true}
      />
    </div>
  );
}
