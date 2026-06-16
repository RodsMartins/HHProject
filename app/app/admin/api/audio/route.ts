import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audioAsset } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/session";
import { extForMime, isValidKey, saveAudio, deleteAudio } from "@/lib/audio";

export const runtime = "nodejs";

// Upload audio. Route handler (not a server action) so it goes through the
// dedicated nginx `location ^/admin/api/audio` block (large body, no websocket
// upgrade headers) — server actions fall through to `location /` whose
// `Connection: upgrade` header truncates multipart bodies ("Unexpected end of form").
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Session expirée — reconnecte-toi puis réessaie." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      {
        error:
          "L'envoi a été interrompu avant la fin (fichier trop volumineux ou connexion coupée). Vérifie que le fichier fait moins de 50 Mo et réessaie.",
      },
      { status: 400 },
    );
  }

  const key = String(form.get("key") ?? "").trim();
  const file = form.get("file");
  if (!isValidKey(key)) {
    return NextResponse.json(
      { error: "Clé invalide : uniquement minuscules, chiffres et « _ », entre 3 et 40 caractères (ex. m1_respiration)." },
      { status: 400 },
    );
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Aucun fichier sélectionné." }, { status: 400 });
  }
  if (file.size > 50 * 1024 * 1024) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return NextResponse.json(
      { error: `Fichier trop volumineux : ${mb} Mo. La taille maximale est de 50 Mo.` },
      { status: 400 },
    );
  }
  const ext = extForMime(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: `Format non pris en charge${file.type ? ` (${file.type})` : ""}. Formats acceptés : MP3, M4A, WAV, OGG.` },
      { status: 400 },
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const filename = await saveAudio(key, ext, buf);

  const existing = await db.select().from(audioAsset).where(eq(audioAsset.key, key)).limit(1);
  if (existing[0]) {
    if (existing[0].filename !== filename) await deleteAudio(existing[0].filename);
    await db
      .update(audioAsset)
      .set({ filename, mime: file.type, sizeBytes: file.size, uploadedBy: session.id })
      .where(eq(audioAsset.key, key));
  } else {
    await db.insert(audioAsset).values({
      key,
      filename,
      mime: file.type,
      sizeBytes: file.size,
      uploadedBy: session.id,
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const key = new URL(req.url).searchParams.get("key") ?? "";
  const row = await db.select().from(audioAsset).where(eq(audioAsset.key, key)).limit(1);
  if (row[0]) {
    await deleteAudio(row[0].filename);
    await db.delete(audioAsset).where(eq(audioAsset.key, key));
  }
  return NextResponse.json({ ok: true });
}
