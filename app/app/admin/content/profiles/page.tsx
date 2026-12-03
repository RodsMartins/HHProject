import Link from "next/link";
import { requireSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultProfiles, getResolvedContent } from "@/lib/resolve-content";
import { getSession } from "@/lib/session";
import { parseOverrideForm, saveOverridesBatch } from "@/lib/save-overrides";
import { OverrideField } from "@/components/admin/OverrideField";

async function saveProfiles(formData: FormData) {
  "use server";
  await requireSession();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const inputs = parseOverrideForm(formData);
  await saveOverridesBatch(inputs, s.id);
  revalidatePath("/", "layout");
  redirect("/admin/content/profiles?saved=1");
}

export default async function ProfilesEditor({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireSession();
  const { saved } = await searchParams;
  const { profiles } = await getResolvedContent();
  return (
    <div>
      <Link href="/admin/content" className="text-sm text-[var(--primary)] hover:underline">
        ← Édition du contenu
      </Link>
      <h1 className="font-serif text-2xl text-slate-900 mt-2 mb-4">Profils</h1>
      {saved && <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-2 text-sm text-green-800">Enregistré.</div>}
      <form action={saveProfiles} className="space-y-4 max-w-2xl">
        {profiles.map((p) => {
          const def = defaultProfiles.find((x) => x.key === p.key)!;
          return (
            <div key={p.key} className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
              <div className="h-1.5" style={{ background: p.accent }} />
              <div className="p-4">
                <div className="text-xs uppercase tracking-wide text-slate-400 mb-2 font-mono">{p.key}</div>
                <OverrideField scope="profile" scopeKey={p.key} field="name" label="Nom" defaultValue={def.name} currentValue={p.name} />
                <OverrideField scope="profile" scopeKey={p.key} field="tagline" label="Phrase d'accroche" defaultValue={def.tagline} currentValue={p.tagline} rows={2} />
                <OverrideField scope="profile" scopeKey={p.key} field="description" label="Description complète" defaultValue={def.description} currentValue={p.description} rows={10} />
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
