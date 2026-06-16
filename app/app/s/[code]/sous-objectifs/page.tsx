import { notFound } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getInitialObjective, getSubObjectives } from "@/lib/participant-state";
import { SousObjectifs } from "@/components/student/SousObjectifs";

export default async function SousObjectifsPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) notFound();
  const [objective, items] = await Promise.all([getInitialObjective(p.id), getSubObjectives(p.id)]);
  const onboarding = !p.subObjectivesDoneAt;
  return <SousObjectifs code={code} objective={objective} items={items} onboarding={onboarding} />;
}
