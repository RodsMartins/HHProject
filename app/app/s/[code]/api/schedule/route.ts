import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { practiceSchedule } from "@/lib/schema";
import { requireParticipant } from "@/lib/participant-auth";
import { readJsonLimited } from "@/lib/request-guard";
import { and, eq } from "drizzle-orm";
import { notifyAdmins } from "@/lib/push";
import { describeSchedule } from "@/lib/schedule";
import { defaultExercises } from "@/lib/resolve-content";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const parsed = await readJsonLimited<{
    exerciseKey?: string;
    frequency?: string;
    timeOfDay?: string;
    daysOfWeek?: number[];
    startsAt?: string | null;
  }>(req, {});
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const { exerciseKey, frequency, timeOfDay } = body;
  if (!exerciseKey || !frequency || !timeOfDay) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (!["daily", "every_2_days", "twice_weekly", "custom"].includes(frequency)) {
    return NextResponse.json({ error: "bad_frequency" }, { status: 400 });
  }
  if (!/^\d{2}:\d{2}$/.test(timeOfDay)) {
    return NextResponse.json({ error: "bad_time" }, { status: 400 });
  }
  const daysOfWeek = Array.isArray(body.daysOfWeek)
    ? body.daysOfWeek.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    : [];
  const startsAt = body.startsAt ? new Date(body.startsAt) : new Date();

  // Upsert: delete existing schedule for this (participant, exercise) then insert.
  await db
    .delete(practiceSchedule)
    .where(
      and(
        eq(practiceSchedule.participantId, p.id),
        eq(practiceSchedule.exerciseKey, exerciseKey),
      ),
    );
  await db.insert(practiceSchedule).values({
    participantId: p.id,
    exerciseKey,
    frequency,
    timeOfDay,
    daysOfWeek,
    startsAt,
  });

  // Notifie les admins abonnés (push) qu'un rappel vient d'être fixé.
  const ex = defaultExercises[exerciseKey];
  const who = p.label ? `${p.label} (${p.code})` : p.code;
  await notifyAdmins({
    title: "Nouveau rappel fixé 🔔",
    body: `${who} — ${ex?.title ?? exerciseKey} : ${describeSchedule({ frequency: frequency as "daily" | "every_2_days" | "twice_weekly" | "custom", timeOfDay, daysOfWeek, startsAt })}`,
    url: `${process.env.PUBLIC_URL ?? ""}/admin/reminders`,
    tag: "admin-reminder",
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const url = new URL(req.url);
  const exerciseKey = url.searchParams.get("exerciseKey");
  if (!exerciseKey) return NextResponse.json({ error: "missing_exercise" }, { status: 400 });
  await db
    .delete(practiceSchedule)
    .where(
      and(
        eq(practiceSchedule.participantId, p.id),
        eq(practiceSchedule.exerciseKey, exerciseKey),
      ),
    );
  return NextResponse.json({ ok: true });
}
