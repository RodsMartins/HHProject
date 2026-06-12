import { db } from "./db";
import { pushSubscription, notificationLog, exerciseAttempt } from "./schema";
import { eq, desc, sql, gt, and } from "drizzle-orm";

export type ParticipantNotifStatus = {
  hasPush: boolean;
  deviceCount: number;
  lastNotifAt: Date | null;
  lastNotifClickedAt: Date | null;
  lastNotifStatus: string | null;
  lastNotifExercise: string | null;
  activityAfterLastNotif: boolean;
};

export async function getParticipantNotifStatus(participantId: string): Promise<ParticipantNotifStatus> {
  const [subCount] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(pushSubscription)
    .where(eq(pushSubscription.participantId, participantId));

  const [lastNotif] = await db
    .select()
    .from(notificationLog)
    .where(eq(notificationLog.participantId, participantId))
    .orderBy(desc(notificationLog.sentAt))
    .limit(1);

  let activityAfter = false;
  if (lastNotif?.sentAt) {
    const [act] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(exerciseAttempt)
      .where(
        and(
          eq(exerciseAttempt.participantId, participantId),
          gt(exerciseAttempt.createdAt, lastNotif.sentAt),
        ),
      );
    activityAfter = (act?.n ?? 0) > 0;
  }

  return {
    hasPush: (subCount?.n ?? 0) > 0,
    deviceCount: subCount?.n ?? 0,
    lastNotifAt: (lastNotif?.sentAt as Date) ?? null,
    lastNotifClickedAt: (lastNotif?.clickedAt as Date) ?? null,
    lastNotifStatus: lastNotif?.status ?? null,
    lastNotifExercise: lastNotif?.exerciseKey ?? null,
    activityAfterLastNotif: activityAfter,
  };
}

export type NotifLogRow = {
  id: string;
  exerciseKey: string | null;
  forDate: Date;
  sentAt: Date | null;
  delivered: boolean | null;
  clickedAt: Date | null;
  status: string | null;
};

export async function listNotifLog(participantId: string, limit = 50): Promise<NotifLogRow[]> {
  const rows = await db
    .select()
    .from(notificationLog)
    .where(eq(notificationLog.participantId, participantId))
    .orderBy(desc(notificationLog.sentAt))
    .limit(limit);
  return rows.map((r) => ({
    id: r.id,
    exerciseKey: r.exerciseKey,
    forDate: r.forDate as Date,
    sentAt: r.sentAt as Date | null,
    delivered: r.delivered,
    clickedAt: r.clickedAt as Date | null,
    status: r.status,
  }));
}
