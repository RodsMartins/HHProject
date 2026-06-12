import { notFound, redirect } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getResolvedExercise } from "@/lib/resolve-content";
import { getExerciseProgress } from "@/lib/participant-state";

export default async function ExerciseEntryPage({
  params,
}: {
  params: Promise<{ code: string; ex: string }>;
}) {
  const { code, ex } = await params;
  const exercise = await getResolvedExercise(ex);
  if (!exercise) notFound();
  const p = await findParticipantByCode(code);
  if (!p) notFound();
  const progress = await getExerciseProgress(p.id);
  const done = progress.get(ex)?.introDone ?? false;
  redirect(`/s/${code}/exercice/${ex}/${done ? "core" : "intro"}`);
}
