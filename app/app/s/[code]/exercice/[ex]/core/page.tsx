import { notFound } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getResolvedExercise } from "@/lib/resolve-content";
import { Shell } from "@/components/student/Shell";
import { ExerciseRunner } from "./ExerciseRunner";
import { getActiveContracts, getActiveThoughtContracts } from "@/lib/participant-state";
import { getExerciseProgress } from "@/lib/participant-state";
import { PointDeChoixFlow } from "@/components/student/PointDeChoixFlow";
import { QuitExercise } from "@/components/student/QuitExercise";

export default async function ExerciseCorePage({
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
  const isFirstPractice = (progress.get(ex)?.coreCount ?? 0) === 0;

  if (ex === "point_de_choix") {
    return (
      <Shell>
        <QuitExercise code={code} />
        <PointDeChoixFlow code={code} exerciseKey={ex} />
      </Shell>
    );
  }

  let contractCount = 0;
  if (ex === "contrat_acceptation") contractCount = (await getActiveContracts(p.id)).length;
  else if (ex === "contrat_pensees") contractCount = (await getActiveThoughtContracts(p.id)).length;
  return (
    <Shell>
      <ExerciseRunner
        code={code}
        exercise={exercise}
        section="core"
        contractCount={contractCount}
        isFirstPractice={isFirstPractice}
      />
    </Shell>
  );
}
