import { ProfilFlow } from "./ProfilFlow";
import { getResolvedContent } from "@/lib/resolve-content";

export default async function ProfilPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { profiles } = await getResolvedContent();
  return <ProfilFlow code={code} profiles={profiles} />;
}
