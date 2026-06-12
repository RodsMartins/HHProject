import { redirect } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getResolvedContent } from "@/lib/resolve-content";
import { canChooseSecondProfile } from "@/lib/participant-state";
import { ProfilSecondFlow } from "./ProfilSecondFlow";

export default async function ProfilSecondPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) redirect(`/s/${code}`);
  const unlock = canChooseSecondProfile(p.profileChosenAt as Date | null);
  if (!unlock.ok) redirect(`/s/${code}/accueil`);
  const { profiles } = await getResolvedContent();
  const others = profiles.filter((x) => x.key !== p.profileKey);
  return <ProfilSecondFlow code={code} profiles={others} currentKey={p.profileKey ?? ""} />;
}
