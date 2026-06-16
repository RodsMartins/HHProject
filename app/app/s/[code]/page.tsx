import Link from "next/link";
import { findParticipantByCode } from "@/lib/participant";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { getResolvedContent } from "@/lib/resolve-content";
import { getInitialObjective } from "@/lib/participant-state";
import { WelcomeBack } from "@/components/student/WelcomeBack";

export default async function LandingPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  const consented = !!p?.consentAt;
  const baselineDone = !!p?.baselineDoneAt;
  const subObjectivesDone = !!p?.subObjectivesDoneAt;
  const profileSelected = !!p?.profileKey;

  // Une fois le profil choisi (onboarding terminé), on n'affiche plus la page de
  // bienvenue : on félicite le participant, on lui rappelle son objectif initial
  // et on lui demande de s'auto-évaluer (1-10) avant de reprendre sa séance.
  if (profileSelected && p) {
    const objective = await getInitialObjective(p.id);
    return <WelcomeBack code={code} objective={objective} />;
  }

  const { landing } = await getResolvedContent();

  let nextHref = `/s/${code}/baseline`;
  let label = "Commencer";
  if (consented && !baselineDone) {
    nextHref = `/s/${code}/baseline`;
    label = "Reprendre le questionnaire";
  } else if (baselineDone && !subObjectivesDone) {
    nextHref = `/s/${code}/sous-objectifs`;
    label = "Définir mes sous-objectifs";
  } else if (subObjectivesDone && !profileSelected) {
    nextHref = `/s/${code}/profil`;
    label = "Choisir mon profil";
  }

  return (
    <Shell>
      <div className="pt-12">
        <Heading>{landing.title}</Heading>
        <Body>{landing.body}</Body>
      </div>
      <NavFooter>
        <Link href={nextHref} className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)]">
          {label}
        </Link>
      </NavFooter>
    </Shell>
  );
}
