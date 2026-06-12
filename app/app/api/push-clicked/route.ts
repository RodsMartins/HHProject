import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notificationLog } from "@/lib/schema";
import { eq, isNull, and, sql } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { notifId?: string };
  if (!body.notifId) return NextResponse.json({ error: "missing" }, { status: 400 });
  await db
    .update(notificationLog)
    .set({ clickedAt: sql`now()`, status: "clicked" })
    .where(and(eq(notificationLog.id, body.notifId), isNull(notificationLog.clickedAt)));
  return NextResponse.json({ ok: true });
}
