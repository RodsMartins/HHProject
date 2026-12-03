import Link from "next/link";
import { requireSession } from "@/lib/session";
import { defaultExerciseList } from "@/lib/resolve-content";

export default async function ContentIndex() {
  await requireSession();
  const links = [
    { href: "/admin/content/landing", title: "Page d'accueil étudiant", desc: "Texte de bienvenue affiché en ouvrant le lien." },
    { href: "/admin/content/baseline", title: "Questionnaire initial", desc: "Sections, intros et questions du baseline." },
    { href: "/admin/content/profiles", title: "Profils de procrastination", desc: "Noms, taglines et descriptions des 5 profils." },
    { href: "/admin/content/custom", title: "Exercices personnalisés", desc: "Créez de nouveaux exercices au-delà des 8 préfaits." },
  ];
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-slate-900">Édition du contenu</h1>
      <p className="text-sm text-slate-500 max-w-2xl">
        Modifie librement les textes affichés. La structure des exercices et les identifiants de réponse restent figés pour garantir l'intégrité des données de recherche.
      </p>

      <section>
        <h2 className="text-sm font-medium text-slate-700 mb-3">Général</h2>
        <div className="space-y-3">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="block rounded-2xl border border-[var(--border)] bg-white p-4 hover:border-slate-400">
              <div className="text-[15px] font-medium text-slate-900">{l.title}</div>
              <div className="text-sm text-slate-500">{l.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium text-slate-700 mb-3">Exercices</h2>
        <div className="space-y-3">
          {defaultExerciseList.map((e) => (
            <Link key={e.key} href={`/admin/content/exercises/${e.key}`} className="block rounded-2xl border border-[var(--border)] bg-white overflow-hidden hover:border-slate-400">
              <div className="h-1.5" style={{ background: e.theme }} />
              <div className="p-4">
                <div className="text-[15px] font-medium text-slate-900">{e.title}</div>
                <div className="text-sm text-slate-500">
                  Intro: {e.introItems.length} bloc{e.introItems.length > 1 ? "s" : ""} · Pratique: {e.coreItems.length} bloc{e.coreItems.length > 1 ? "s" : ""}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
