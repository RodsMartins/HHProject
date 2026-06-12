import { notFound } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getResolvedExercise } from "@/lib/resolve-content";
import { Shell } from "@/components/student/Shell";
import { ExerciseRunner } from "../core/ExerciseRunner";

export default async function ExerciseIntroPage({
  params,
}: {
  params: Promise<{ code: string; ex: string }>;
}) {
  const { code, ex } = await params;
  const exercise = await getResolvedExercise(ex);
  if (!exercise) notFound();
  const p = await findParticipantByCode(code);
  if (!p) notFound();
  return (
    <Shell>
      <ExerciseRunner code={code} exercise={exercise} section="intro" />
    </Shell>
  );
}
