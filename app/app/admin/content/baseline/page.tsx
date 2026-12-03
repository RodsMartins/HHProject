import Link from "next/link";
import { requireSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultBaseline, getResolvedContent } from "@/lib/resolve-content";
import { getSession } from "@/lib/session";
import { parseOverrideForm, saveOverridesBatch } from "@/lib/save-overrides";
import { OverrideField } from "@/components/admin/OverrideField";
import { ItemEditor } from "../ItemEditor";

async function saveBaseline(formData: FormData) {
  "use server";
  await requireSession();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const inputs = parseOverrideForm(formData);
  await saveOverridesBatch(inputs, s.id);
  revalidatePath("/", "layout");
  redirect("/admin/content/baseline?saved=1");
}

export default async function BaselineEditor({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireSession();
  const { saved } = await searchParams;
  const { baseline } = await getResolvedContent();
  return (
    <div>
      <Link href="/admin/content" className="text-sm text-[var(--primary)] hover:underline">
        ← Édition du contenu
      </Link>
      <h1 className="font-serif text-2xl text-slate-900 mt-2 mb-4">Questionnaire initial</h1>
      {saved && <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-2 text-sm text-green-800">Enregistré.</div>}
      <form action={saveBaseline} className="space-y-4 max-w-3xl">
        {baseline.map((sec) => {
          const def = defaultBaseline.find((x) => x.key === sec.key)!;
          return (
            <div key={sec.key} className="rounded-2xl border border-[var(--border)] bg-white p-4">
              <div className="text-xs uppercase tracking-wide text-slate-400 mb-2 font-mono">section · {sec.key}</div>
              <OverrideField scope="section" scopeKey={`baseline.${sec.key}`} field="title" label="Titre de section" defaultValue={def.title ?? ""} currentValue={sec.title ?? ""} />
              <OverrideField scope="section" scopeKey={`baseline.${sec.key}`} field="intro" label="Intro" defaultValue={def.intro ?? ""} currentValue={sec.intro ?? ""} rows={3} />
              <div className="mt-4 space-y-3 pl-4 border-l-2 border-slate-100">
                {sec.items.map((it, i) => (
                  <ItemEditor
                    key={it.key}
                    item={it}
                    defaultItem={def.items[i]}
                    scopeKey={`baseline.${sec.key}.${it.key}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
        <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white hover:bg-[var(--primary-hover)]">
          Enregistrer tout
        </button>
      </form>
    </div>
  );
}
