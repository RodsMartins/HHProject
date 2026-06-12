import Link from "next/link";
import { CustomExerciseForm } from "@/components/admin/CustomExerciseForm";

export default function NewCustomExercise() {
  return (
    <div>
      <Link href="/admin/content/custom" className="text-sm text-[var(--primary)] hover:underline">
        ← Exercices personnalisés
      </Link>
      <h1 className="font-serif text-2xl text-slate-900 mt-2 mb-4">Nouvel exercice</h1>
      <CustomExerciseForm />
    </div>
  );
}
