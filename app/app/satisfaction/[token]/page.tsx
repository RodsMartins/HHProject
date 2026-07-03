import { db } from "@/lib/db";
import { surveyInvitation } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { SatisfactionForm } from "./SatisfactionForm";
import { InvalidLink } from "./InvalidLink";

// Un rendu mis en cache pourrait servir un formulaire « valide » après
// complétion/révocation du lien — toujours vérifier l'invitation en base.
export const dynamic = "force-dynamic";

export const metadata = { title: "Évaluation du site web" };

export default async function SatisfactionPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const rows = /^[a-z0-9]{10,64}$/.test(token)
    ? await db.select().from(surveyInvitation).where(eq(surveyInvitation.token, token)).limit(1)
    : [];
  const inv = rows[0];
  if (!inv || inv.revokedAt || inv.completedAt) return <InvalidLink />;
  return <SatisfactionForm token={token} />;
}
