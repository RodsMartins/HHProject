import { NextResponse } from "next/server";
import { requireParticipant } from "@/lib/participant-auth";
import { listAllTasks } from "@/lib/tasks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const auth = await requireParticipant(code);
  if (!auth.ok) return auth.res;
  const p = auth.p;
  const tasks = await listAllTasks(p.id);
  return NextResponse.json({ tasks });
}
