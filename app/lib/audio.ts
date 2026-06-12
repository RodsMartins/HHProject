import { promises as fs, createReadStream, statSync, existsSync } from "node:fs";
import path from "node:path";

export const AUDIO_DIR = process.env.AUDIO_DIR ?? path.join(process.cwd(), "audio");

const MIME_EXT: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
};

export function extForMime(mime: string): string | null {
  return MIME_EXT[mime] ?? null;
}

export function isValidKey(key: string): boolean {
  return /^[a-z0-9_]{3,40}$/.test(key);
}

export async function ensureAudioDir(): Promise<void> {
  await fs.mkdir(AUDIO_DIR, { recursive: true });
}

export async function saveAudio(key: string, ext: string, data: Buffer): Promise<string> {
  await ensureAudioDir();
  const filename = `${key}.${ext}`;
  const full = path.join(AUDIO_DIR, filename);
  await fs.writeFile(full, data);
  return filename;
}

export async function deleteAudio(filename: string): Promise<void> {
  const full = path.join(AUDIO_DIR, filename);
  try {
    await fs.unlink(full);
  } catch {
    // ignore
  }
}

export function findAudioFile(key: string): { full: string; mime: string } | null {
  const candidates = Object.entries(MIME_EXT);
  for (const [mime, ext] of candidates) {
    const full = path.join(AUDIO_DIR, `${key}.${ext}`);
    if (existsSync(full)) return { full, mime };
  }
  return null;
}

export function streamFileWithRange(
  full: string,
  mime: string,
  rangeHeader: string | null,
): Response {
  const stat = statSync(full);
  const size = stat.size;

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), size - 1) : size - 1;
      if (start <= end && start < size) {
        const chunk = end - start + 1;
        const stream = createReadStream(full, { start, end });
        return new Response(stream as unknown as ReadableStream, {
          status: 206,
          headers: {
            "Content-Type": mime,
            "Content-Length": String(chunk),
            "Content-Range": `bytes ${start}-${end}/${size}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": "public, max-age=86400",
          },
        });
      }
    }
  }

  const stream = createReadStream(full);
  return new Response(stream as unknown as ReadableStream, {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(size),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
