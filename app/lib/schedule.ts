import { db } from "./db";
import { practiceSchedule, participant } from "./schema";
import { and, eq, isNull, desc } from "drizzle-orm";

export type Frequency = "daily" | "every_2_days" | "twice_weekly" | "custom";

export type Schedule = {
  id: string;
  participantId: string;
  exerciseKey: string;
  frequency: Frequency;
  timeOfDay: string;
  daysOfWeek: number[];
  startsAt: Date | null;
  notes: string | null;
  pausedAt: Date | null;
  createdAt: Date;
};

const DAY_LABELS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function describeSchedule(s: Pick<Schedule, "frequency" | "timeOfDay" | "daysOfWeek" | "startsAt">): string {
  const time = s.timeOfDay;
  switch (s.frequency) {
    case "daily":
      return `tous les jours à ${time}`;
    case "every_2_days":
      if (s.startsAt) {
        const d = DAY_LABELS[s.startsAt.getDay()];
        return `tous les 2 jours à partir de ${d}, à ${time}`;
      }
      return `tous les 2 jours à ${time}`;
    case "twice_weekly":
    case "custom": {
      const days = (s.daysOfWeek ?? []).sort().map((d) => DAY_LABELS[d]);
      if (days.length === 0) return `2× par semaine à ${time}`;
      return `tous les ${days.join(" et ")} à ${time}`;
    }
  }
}

export async function listSchedulesForParticipant(participantId: string): Promise<Schedule[]> {
  const rows = await db
    .select()
    .from(practiceSchedule)
    .where(eq(practiceSchedule.participantId, participantId));
  return rows.map((r) => ({
    id: r.id,
    participantId: r.participantId,
    exerciseKey: r.exerciseKey,
    frequency: r.frequency as Frequency,
    timeOfDay: r.timeOfDay,
    daysOfWeek: (r.daysOfWeek ?? []) as number[],
    startsAt: r.startsAt as Date | null,
    notes: r.notes,
    pausedAt: r.pausedAt as Date | null,
    createdAt: r.createdAt as Date,
  }));
}

export type ScheduleWithParticipant = Schedule & {
  participantCode: string;
  participantLabel: string | null;
};

/** Tous les rappels actifs (non en pause), participants non archivés, plus récents d'abord. */
export async function listAllSchedules(): Promise<ScheduleWithParticipant[]> {
  const rows = await db
    .select({ s: practiceSchedule, code: participant.code, label: participant.label })
    .from(practiceSchedule)
    .innerJoin(participant, eq(participant.id, practiceSchedule.participantId))
    .where(and(isNull(participant.archivedAt), isNull(practiceSchedule.pausedAt)))
    .orderBy(desc(practiceSchedule.createdAt));
  return rows.map((r) => ({
    id: r.s.id,
    participantId: r.s.participantId,
    exerciseKey: r.s.exerciseKey,
    frequency: r.s.frequency as Frequency,
    timeOfDay: r.s.timeOfDay,
    daysOfWeek: (r.s.daysOfWeek ?? []) as number[],
    startsAt: r.s.startsAt as Date | null,
    notes: r.s.notes,
    pausedAt: r.s.pausedAt as Date | null,
    createdAt: r.s.createdAt as Date,
    participantCode: r.code,
    participantLabel: r.label,
  }));
}

export type ReminderForToday = {
  schedule: Schedule;
  participantId: string;
  participantCode: string;
  participantLabel: string | null;
};

/** Return active schedules whose next occurrence falls on `today`. */
export async function listRemindersForDate(today: Date): Promise<ReminderForToday[]> {
  const dayOfWeek = today.getDay();
  const rows = await db
    .select({
      schedule: practiceSchedule,
      pCode: participant.code,
      pLabel: participant.label,
      pId: participant.id,
    })
    .from(practiceSchedule)
    .innerJoin(participant, eq(participant.id, practiceSchedule.participantId))
    .where(
      and(
        isNull(practiceSchedule.pausedAt),
        isNull(participant.archivedAt),
      ),
    );
  const result: ReminderForToday[] = [];
  for (const r of rows) {
    const s = r.schedule;
    let due = false;
    if (s.frequency === "daily") due = true;
    else if (s.frequency === "every_2_days") {
      const start = (s.startsAt ?? s.createdAt) as Date | null;
      if (start) {
        const days = Math.floor((today.getTime() - new Date(start).setHours(0, 0, 0, 0)) / 86400_000);
        if (days >= 0 && days % 2 === 0) due = true;
      }
    } else if (s.frequency === "twice_weekly" || s.frequency === "custom") {
      if ((s.daysOfWeek ?? []).includes(dayOfWeek)) due = true;
    }
    if (due) {
      result.push({
        schedule: {
          id: s.id,
          participantId: s.participantId,
          exerciseKey: s.exerciseKey,
          frequency: s.frequency as Frequency,
          timeOfDay: s.timeOfDay,
          daysOfWeek: (s.daysOfWeek ?? []) as number[],
          startsAt: s.startsAt as Date | null,
          notes: s.notes,
          pausedAt: s.pausedAt as Date | null,
          createdAt: s.createdAt as Date,
        },
        participantId: r.pId,
        participantCode: r.pCode,
        participantLabel: r.pLabel,
      });
    }
  }
  // Sort by time
  result.sort((a, b) => a.schedule.timeOfDay.localeCompare(b.schedule.timeOfDay));
  return result;
}
