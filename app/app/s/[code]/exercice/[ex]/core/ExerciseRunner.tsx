"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import type { Exercise, ExerciseSection } from "@/content/types";
import { ExerciseScreen } from "@/components/student/ExerciseScreen";
import { Heading, Body, NavFooter } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { ScheduleSetup } from "@/components/student/ScheduleSetup";

export function ExerciseRunner({
  code,
  exercise,
  section,
  contractCount,
  isFirstPractice,
}: {
  code: string;
  exercise: Exercise;
  section: ExerciseSection;
  contractCount?: number;
  isFirstPractice?: boolean;
}) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [scheduleStep, setScheduleStep] = useState<"prompt" | "skipped" | "done">("prompt");

  // Intro: after submitting, go straight into the practice (continuous flow).
  if (section === "intro") {
    return (
      <ExerciseScreen
        code={code}
        exercise={exercise}
        section="intro"
        contractCount={contractCount}
        onSubmitted={() => router.push(`/s/${code}/exercice/${exercise.key}/core`)}
      />
    );
  }

  if (done) {
    const showSchedule = isFirstPractice; // only first time they fully practice
    return (
      <>
        <Heading>Merci !</Heading>
        <Body>
          Tes réponses sont enregistrées. Tu peux refaire cet exercice à tout moment depuis ta page d&apos;accueil.
        </Body>
        {showSchedule && scheduleStep === "prompt" && (
          <ScheduleSetup
            code={code}
            exerciseKey={exercise.key}
            exerciseTitle={exercise.title}
            onDone={() => setScheduleStep("done")}
            onSkip={() => setScheduleStep("skipped")}
          />
        )}
        {showSchedule && scheduleStep === "done" && (
          <div className="my-4 rounded-2xl border border-[var(--success)]/40 bg-[var(--success)]/5 p-4">
            <p className="text-sm text-slate-700">
              ✓ Rappel programmé. Tu pourras le modifier depuis l&apos;accueil.
            </p>
          </div>
        )}
        <NavFooter>
          <div className="flex flex-col gap-3">
            <Link
              href={`/s/${code}/accueil`}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)]"
            >
              Retour à l&apos;accueil
            </Link>
            <Button
              variant="secondary"
              onClick={() => {
                setDone(false);
                router.refresh();
              }}
            >
              Refaire l&apos;exercice
            </Button>
          </div>
        </NavFooter>
      </>
    );
  }

  return (
    <ExerciseScreen
      code={code}
      exercise={exercise}
      section="core"
      contractCount={contractCount}
      isFirstPractice={isFirstPractice}
      onSubmitted={() => setDone(true)}
    />
  );
}
