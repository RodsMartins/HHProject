import { notFound } from "next/navigation";
import { findParticipantByCode, touchParticipant } from "@/lib/participant";
import { getParticipantSession } from "@/lib/participant-auth";
import { ParticipantAuth } from "@/components/student/ParticipantAuth";
import { ActivityTracker } from "@/components/student/ActivityTracker";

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

  // Auth gate (couvre toutes les pages /s/[code]). Les route handlers /api/auth
  // ne passent pas par ce layout, donc l'écran d'auth peut s'y connecter.
  if (!p.passwordHash) {
    return <ParticipantAuth code={code} mode="signup" />;
  }
  const sess = await getParticipantSession();
  if (!sess || sess.participantId !== p.id) {
    return <ParticipantAuth code={code} mode="login" />;
  }
  if (p.mustChangePassword) {
    return <ParticipantAuth code={code} mode="change" />;
  }

  return (
    <>
      {children}
      <ActivityTracker code={code} />
    </>
  );
}
