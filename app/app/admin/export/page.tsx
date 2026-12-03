import Link from "next/link";
import { requireSession } from "@/lib/session";
import { listDocuments } from "@/lib/documents";

export const dynamic = "force-dynamic";

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
  return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

const items = [
  { href: "/admin/export/participants.csv", title: "participants.csv", desc: "Un participant par ligne (avec statut archivé)" },
  { href: "/admin/export/questions.csv", title: "questions.csv", desc: "Codebook : toutes les questions, type, options. À ouvrir d'abord pour la doc." },
  { href: "/admin/export/responses.csv", title: "responses.csv", desc: "Baseline — format long avec question_text + answer_label" },
  { href: "/admin/export/responses_wide.csv", title: "responses_wide.csv", desc: "Baseline — pivoté, dernière tentative par question" },
  { href: "/admin/export/exercise_responses_long.csv", title: "exercise_responses_long.csv", desc: "Exercices — explosion des payloads en lignes individuelles, avec answer_numeric pour Likert" },
  { href: "/admin/export/attempts.csv", title: "attempts.csv", desc: "Brut : tentatives d'exercices avec payload JSON" },
];

export default async function ExportPage() {
  await requireSession();
  const docs = await listDocuments();
  return (
    <div>
      <h1 className="font-serif text-2xl text-slate-900 mb-4">Exports CSV</h1>
      <p className="text-sm text-slate-500 mb-6">UTF-8 avec BOM. Compatible Excel, R, Python, SPSS.</p>
      <div className="space-y-3">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="block rounded-2xl border border-[var(--border)] bg-white p-4 hover:border-slate-400">
            <div className="font-mono text-[var(--primary)]">{i.title}</div>
            <div className="text-sm text-slate-500">{i.desc}</div>
          </Link>
        ))}
      </div>

      {docs.length > 0 && (
        <>
          <h2 className="font-serif text-xl text-slate-900 mt-10 mb-4">Documents</h2>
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
        </>
      )}
    </div>
  );
}
