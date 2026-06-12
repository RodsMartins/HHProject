import { db } from "@/lib/db";
import { audioAsset } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { extForMime, isValidKey, saveAudio, deleteAudio } from "@/lib/audio";
import { collectAllItems } from "@/content";

async function uploadAudio(formData: FormData) {
  "use server";
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const key = String(formData.get("key") ?? "").trim();
  const file = formData.get("file") as File | null;
  if (!isValidKey(key)) throw new Error("key invalide: a-z0-9_ (3-40)");
  if (!file) throw new Error("fichier manquant");
  if (file.size > 25 * 1024 * 1024) throw new Error("fichier trop gros (>25 Mo)");
  const ext = extForMime(file.type);
  if (!ext) throw new Error(`type non supporté: ${file.type}`);
  const buf = Buffer.from(await file.arrayBuffer());
  const filename = await saveAudio(key, ext, buf);

  const existing = await db.select().from(audioAsset).where(eq(audioAsset.key, key)).limit(1);
  if (existing[0]) {
    if (existing[0].filename !== filename) await deleteAudio(existing[0].filename);
    await db
      .update(audioAsset)
      .set({ filename, mime: file.type, sizeBytes: file.size, uploadedBy: session.id })
      .where(eq(audioAsset.key, key));
  } else {
    await db.insert(audioAsset).values({
      key,
      filename,
      mime: file.type,
      sizeBytes: file.size,
      uploadedBy: session.id,
    });
  }
  revalidatePath("/admin/audio");
}

async function deleteAction(formData: FormData) {
  "use server";
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const key = String(formData.get("key") ?? "");
  const row = await db.select().from(audioAsset).where(eq(audioAsset.key, key)).limit(1);
  if (row[0]) {
    await deleteAudio(row[0].filename);
    await db.delete(audioAsset).where(eq(audioAsset.key, key));
  }
  revalidatePath("/admin/audio");
}

export default async function AudioPage() {
  const assets = await db.select().from(audioAsset).orderBy(desc(audioAsset.createdAt));
  const referencedKeys = new Set(
    collectAllItems()
      .map(({ item }) => (item.kind === "audio" ? item.audioKey : null))
      .filter((k): k is string => !!k),
  );
  const uploaded = new Set(assets.map((a) => a.key));
  const missing = [...referencedKeys].filter((k) => !uploaded.has(k));

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-slate-900">Audios</h1>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Importer un audio</h2>
        <form action={uploadAudio} className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Clé (a-z, 0-9, _)</label>
            <input name="key" placeholder="m1_respiration" required className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-mono outline-none focus:border-[var(--primary)]" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Fichier MP3</label>
            <input name="file" type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg" required className="text-sm" />
          </div>
          <button className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)]">
            Téléverser
          </button>
        </form>
      </section>

      {missing.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="text-sm font-medium text-amber-900 mb-1">Clés référencées mais sans fichier :</div>
          <ul className="text-sm text-amber-800 list-disc pl-5">
            {missing.map((k) => <li key={k} className="font-mono">{k}</li>)}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
        <table className="adm-table">
          <thead><tr><th>Clé</th><th>Fichier</th><th>Type</th><th>Taille</th><th>Importé</th><th>Aperçu</th><th></th></tr></thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id}>
                <td className="font-mono">{a.key}</td>
                <td className="font-mono text-xs">{a.filename}</td>
                <td>{a.mime}</td>
                <td>{Math.round(a.sizeBytes / 1024)} Ko</td>
                <td className="font-mono text-xs">{a.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                <td><audio controls src={`/audio/${a.key}`} className="h-8" /></td>
                <td>
                  <form action={deleteAction}>
                    <input type="hidden" name="key" value={a.key} />
                    <button className="text-sm text-red-600 hover:underline">Supprimer</button>
                  </form>
                </td>
              </tr>
            ))}
            {assets.length === 0 && (
              <tr><td colSpan={7} className="text-center text-slate-500 py-8">Aucun audio importé.</td></tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
