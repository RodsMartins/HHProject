import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { customExercise } from "@/lib/schema";
import { getSession } from "@/lib/session";
import { isValidExerciseKey } from "@/lib/custom-exercises";
import { exercises as hardcodedExercises } from "@/content";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json()) as {
    key?: string;
    spec?: unknown;
    profileKeys?: string[];
    featured?: boolean;
    enabled?: boolean;
  };
  const { key, spec, profileKeys, featured, enabled } = body;
  if (!key || !isValidExerciseKey(key)) {
    return NextResponse.json({ error: "bad_key" }, { status: 400 });
  }
  if (hardcodedExercises[key]) {
    return NextResponse.json({ error: "key_reserved_by_hardcoded" }, { status: 400 });
  }
  if (!spec || typeof spec !== "object") {
    return NextResponse.json({ error: "bad_spec" }, { status: 400 });
  }
  try {
    await db.insert(customExercise).values({
      key,
      spec: spec as object,
      profileKeys: profileKeys ?? [],
      featured: featured ?? true,
      enabled: enabled ?? true,
    });
  } catch (e) {
    return NextResponse.json({ error: "key_taken_or_db_error", detail: String(e) }, { status: 400 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
