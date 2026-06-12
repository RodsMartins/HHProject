import { NextResponse } from "next/server";
import { findAudioFile, streamFileWithRange } from "@/lib/audio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!/^[a-z0-9_]{3,40}$/.test(key)) {
    return NextResponse.json({ error: "bad_key" }, { status: 400 });
  }
  const found = findAudioFile(key);
  if (!found) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const range = req.headers.get("range");
  return streamFileWithRange(found.full, found.mime, range);
}
