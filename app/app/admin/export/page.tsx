import Link from "next/link";

const items = [
  { href: "/admin/export/participants.csv", title: "participants.csv", desc: "Un participant par ligne (avec statut archivé)" },
  { href: "/admin/export/questions.csv", title: "questions.csv", desc: "Codebook : toutes les questions, type, options. À ouvrir d'abord pour la doc." },
  { href: "/admin/export/responses.csv", title: "responses.csv", desc: "Baseline — format long avec question_text + answer_label" },
  { href: "/admin/export/responses_wide.csv", title: "responses_wide.csv", desc: "Baseline — pivoté, dernière tentative par question" },
  { href: "/admin/export/exercise_responses_long.csv", title: "exercise_responses_long.csv", desc: "Exercices — explosion des payloads en lignes individuelles, avec answer_numeric pour Likert" },
  { href: "/admin/export/attempts.csv", title: "attempts.csv", desc: "Brut : tentatives d'exercices avec payload JSON" },
];

export default function ExportPage() {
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
    </div>
  );
}
