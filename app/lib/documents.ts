import { promises as fs, existsSync, statSync } from "node:fs";
import path from "node:path";

// Dossier des documents téléchargeables (PDF, exports, etc.), monté dans le
// conteneur via docker-compose (./data/documents:/app/documents).
export const DOCUMENTS_DIR = process.env.DOCUMENTS_DIR ?? path.join(process.cwd(), "documents");

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".csv": "text/csv; charset=utf-8",
  ".zip": "application/zip",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// Pas de séparateur ni de "..", caractères sûrs uniquement (anti-traversée).
export function isValidDocName(name: string): boolean {
  return /^[A-Za-z0-9 ._-]{1,100}$/.test(name) && !name.includes("..");
}

export async function listDocuments(): Promise<Array<{ name: string; size: number }>> {
  if (!existsSync(DOCUMENTS_DIR)) return [];
  const entries = await fs.readdir(DOCUMENTS_DIR);
  const out: Array<{ name: string; size: number }> = [];
  for (const name of entries) {
    if (name.startsWith(".")) continue;
    const full = path.join(DOCUMENTS_DIR, name);
    const st = statSync(full);
    if (st.isFile()) out.push({ name, size: st.size });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export function findDocument(name: string): { full: string; mime: string } | null {
  if (!isValidDocName(name)) return null;
  const full = path.join(DOCUMENTS_DIR, name);
  if (!existsSync(full) || !statSync(full).isFile()) return null;
  const ext = path.extname(name).toLowerCase();
  return { full, mime: MIME_BY_EXT[ext] ?? "application/octet-stream" };
}
