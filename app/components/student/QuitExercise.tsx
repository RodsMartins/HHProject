import Link from "next/link";

// Lien discret pour abandonner un exercice sans enregistrer et revenir à l'accueil.
export function QuitExercise({ code }: { code: string }) {
  return (
    <div className="mb-3">
      <Link
        href={`/s/${code}/accueil`}
        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600"
      >
        ✕ Quitter sans enregistrer
      </Link>
    </div>
  );
}
