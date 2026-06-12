import { notFound } from "next/navigation";
import { findParticipantByCode, touchParticipant } from "@/lib/participant";

export default async function StudentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  if (!/^[a-z0-9]{6,12}$/.test(code)) notFound();
  const p = await findParticipantByCode(code);
  if (!p) notFound();
  await touchParticipant(code);
  return <>{children}</>;
}
