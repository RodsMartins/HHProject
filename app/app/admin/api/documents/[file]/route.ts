import { createReadStream, statSync } from "node:fs";
import { getSession } from "@/lib/session";
import { findDocument } from "@/lib/documents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const session = await getSession();
  if (!session) return new Response("unauthorized", { status: 401 });

  const { file } = await params;
  const found = findDocument(file);
  if (!found) return new Response("not_found", { status: 404 });

  const size = statSync(found.full).size;
  const stream = createReadStream(found.full);
  return new Response(stream as unknown as ReadableStream, {
    headers: {
      "Content-Type": found.mime,
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${file}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
