import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { audioAsset } from "@/lib/schema";
import { desc } from "drizzle-orm";
import { collectAllItems } from "@/content";
import { AudioManager } from "./AudioManager";

export default async function AudioPage() {
  await requireSession();
  const assets = await db.select().from(audioAsset).orderBy(desc(audioAsset.createdAt));
  const referencedKeys = new Set(
    collectAllItems()
      .map(({ item }) => (item.kind === "audio" ? item.audioKey : null))
      .filter((k): k is string => !!k),
  );
  const uploaded = new Set(assets.map((a) => a.key));
  const missing = [...referencedKeys].filter((k) => !uploaded.has(k));

  return (
    <AudioManager
      assets={assets.map((a) => ({
        id: a.id,
        key: a.key,
        filename: a.filename,
        mime: a.mime,
        sizeBytes: a.sizeBytes,
        createdAt: a.createdAt ? a.createdAt.toISOString() : null,
      }))}
      missing={missing}
    />
  );
}
