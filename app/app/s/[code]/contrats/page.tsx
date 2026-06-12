import { redirect } from "next/navigation";
import { findParticipantByCode } from "@/lib/participant";
import { getAllContracts, getAllThoughtContracts } from "@/lib/participant-state";
import { Shell, Heading, Body } from "@/components/student/Shell";
import { ContractsList } from "./ContractsList";

type Row = {
  id: string;
  variant: "emotions" | "pensees";
  first: string;
  taches: string;
  valeurs: string;
  createdAt: string;
  archivedAt: Date | null;
};

export default async function ContratsPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) redirect(`/s/${code}`);

  const [emo, tho] = await Promise.all([getAllContracts(p.id), getAllThoughtContracts(p.id)]);
  const all: Row[] = [
    ...emo.map((c) => ({
      id: c.id,
      variant: "emotions" as const,
      first: c.emotions,
      taches: c.taches,
      valeurs: c.valeurs,
      createdAt: c.createdAt.toISOString(),
      archivedAt: c.archivedAt,
    })),
    ...tho.map((c) => ({
      id: c.id,
      variant: "pensees" as const,
      first: c.pensee,
      taches: c.taches,
      valeurs: c.valeurs,
      createdAt: c.createdAt.toISOString(),
      archivedAt: c.archivedAt,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const strip = (r: Row) => ({
    id: r.id,
    variant: r.variant,
    first: r.first,
    taches: r.taches,
    valeurs: r.valeurs,
    createdAt: r.createdAt,
  });
  const active = all.filter((c) => !c.archivedAt).map(strip);
  const archived = all.filter((c) => c.archivedAt).map(strip);

  return (
    <Shell>
      <Heading>Mes contrats d&apos;acceptation</Heading>
      <Body>
        Tu peux avoir jusqu&apos;à 3 contrats actifs. Archive-en un pour faire de la place à un nouveau.
      </Body>
      <ContractsList code={code} active={active} archived={archived} />
    </Shell>
  );
}
