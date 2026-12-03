import { listDocuments } from "@/lib/documents";
import { requireSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

export default async function DocsPage() {
  await requireSession();
  const docs = await listDocuments();
  return (
    <div>
      <h1 className="font-serif text-2xl text-slate-900 mb-4">Documents</h1>
      <p className="text-sm text-slate-500 mb-6">
        Fichiers déposés sur le serveur (documentation, exports archivés…). Cliquer pour télécharger.
      </p>
      {docs.length === 0 ? (
        <p className="text-sm text-slate-500">Aucun document pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {docs.map((d) => (
            <a
              key={d.name}
              href={`/admin/api/documents/${encodeURIComponent(d.name)}`}
              className="block rounded-2xl border border-[var(--border)] bg-white p-4 hover:border-slate-400"
            >
              <div className="font-mono text-[var(--primary)]">{d.name}</div>
              <div className="text-sm text-slate-500">{formatSize(d.size)}</div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
