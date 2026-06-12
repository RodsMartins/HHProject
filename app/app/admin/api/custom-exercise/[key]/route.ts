import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { customExercise } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

export async function PUT(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { key } = await params;
  const body = (await req.json()) as {
    spec?: unknown;
    profileKeys?: string[];
    featured?: boolean;
    enabled?: boolean;
  };
  const { spec, profileKeys, featured, enabled } = body;
  if (!spec || typeof spec !== "object") {
    return NextResponse.json({ error: "bad_spec" }, { status: 400 });
  }
  await db
    .update(customExercise)
    .set({
      spec: spec as object,
      profileKeys: profileKeys ?? [],
      featured: featured ?? true,
      enabled: enabled ?? true,
      updatedAt: sql`now()`,
    })
    .where(eq(customExercise.key, key));
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { key } = await params;
  await db.delete(customExercise).where(eq(customExercise.key, key));
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
