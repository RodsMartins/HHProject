import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { practiceSchedule } from "@/lib/schema";
import { findParticipantByCode } from "@/lib/participant";
import { and, eq, sql } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const body = (await req.json()) as {
    exerciseKey?: string;
    frequency?: string;
    timeOfDay?: string;
    daysOfWeek?: number[];
    startsAt?: string | null;
  };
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
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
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
