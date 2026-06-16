"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Asset = {
  id: string;
  key: string;
  filename: string;
  mime: string;
  sizeBytes: number;
  createdAt: string | null;
};

export function AudioManager({ assets, missing }: { assets: Asset[]; missing: string[] }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [delKey, setDelKey] = useState<string | null>(null);

  const upload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const res = await fetch("/admin/api/audio", { method: "POST", body: fd });
      if (!res.ok) {
        // 413 vient du proxy (corps trop gros) et renvoie du HTML, pas du JSON.
        if (res.status === 413) {
          throw new Error("Fichier trop volumineux : la taille maximale est de 50 Mo.");
        }
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `Échec de l'envoi (HTTP ${res.status}).`);
      }
      formRef.current?.reset();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (key: string) => {
    setDelKey(key);
    setErr(null);
    try {
      const res = await fetch(`/admin/api/audio?key=${encodeURIComponent(key)}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setDelKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-slate-900">Audios</h1>

      <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
        <h2 className="text-sm font-medium text-slate-700 mb-3">Importer un audio</h2>
        <form ref={formRef} onSubmit={upload} className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Clé (a-z, 0-9, _)</label>
            <input name="key" placeholder="m1_respiration" required className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-mono outline-none focus:border-[var(--primary)]" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Fichier MP3</label>
            <input name="file" type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg" required className="text-sm" />
          </div>
          <button disabled={busy} className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-50">
            {busy ? "Téléversement…" : "Téléverser"}
          </button>
        </form>
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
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
                <td className="font-mono text-xs">{a.createdAt?.slice(0, 16).replace("T", " ")}</td>
                <td><audio controls src={`/audio/${a.key}`} className="h-8" /></td>
                <td>
                  <button onClick={() => remove(a.key)} disabled={delKey === a.key} className="text-sm text-red-600 hover:underline disabled:opacity-50">
                    {delKey === a.key ? "…" : "Supprimer"}
                  </button>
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
