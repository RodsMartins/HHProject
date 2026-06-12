import { NextResponse } from "next/server";
import { findParticipantByCode } from "@/lib/participant";
import { listAllTasks } from "@/lib/tasks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const p = await findParticipantByCode(code);
  if (!p) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const tasks = await listAllTasks(p.id);
  return NextResponse.json({ tasks });
}
