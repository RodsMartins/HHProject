import Link from "next/link";
import { requireSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getResolvedContent, defaultLanding } from "@/lib/resolve-content";
import { getSession } from "@/lib/session";
import { parseOverrideForm, saveOverridesBatch } from "@/lib/save-overrides";
import { OverrideField } from "@/components/admin/OverrideField";

async function saveLanding(formData: FormData) {
  "use server";
  await requireSession();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const inputs = parseOverrideForm(formData);
  await saveOverridesBatch(inputs, s.id);
  revalidatePath("/", "layout");
  redirect("/admin/content/landing?saved=1");
}

export default async function LandingEditor({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireSession();
  const { saved } = await searchParams;
  const { landing } = await getResolvedContent();
  return (
    <div>
      <Link href="/admin/content" className="text-sm text-[var(--primary)] hover:underline">
        ← Édition du contenu
      </Link>
      <h1 className="font-serif text-2xl text-slate-900 mt-2 mb-4">Page d'accueil étudiant</h1>
      {saved && <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-2 text-sm text-green-800">Enregistré.</div>}
      <form action={saveLanding} className="space-y-4 max-w-2xl">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
          <OverrideField scope="global" scopeKey="landing" field="title" label="Titre" defaultValue={defaultLanding.title} currentValue={landing.title} />
          <OverrideField scope="global" scopeKey="landing" field="body" label="Texte" defaultValue={defaultLanding.body} currentValue={landing.body} rows={6} />
        </div>
        <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white hover:bg-[var(--primary-hover)]">
          Enregistrer
        </button>
      </form>
    </div>
  );
}
