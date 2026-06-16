import type { Item } from "@/content/types";

export type AttemptSummary = {
  createdAt: Date;
  likert: { key: string; prompt: string; value: number; max: number }[];
  radio: { key: string; prompt: string; label: string }[];
  texts: { key: string; prompt: string; value: string }[];
  checkboxCount: number;
  textCount: number;
};

export function summarizeAttemptItems(
  items: Item[],
  payload: unknown,
  createdAt: Date,
): AttemptSummary {
  const likert: AttemptSummary["likert"] = [];
  const radio: AttemptSummary["radio"] = [];
  const texts: AttemptSummary["texts"] = [];
  let checkboxCount = 0;
  const p = (payload ?? {}) as Record<string, unknown>;
  // Itère dans l'ordre des items (ordre du contenu), pas l'ordre du payload.
  for (const item of items) {
    const v = p[item.key];
    if (v === undefined || v === null) continue;
    if (item.kind === "likert" && typeof v === "number") {
      likert.push({ key: item.key, prompt: item.prompt, value: v, max: item.scale });
    } else if (item.kind === "radio" && typeof v === "string") {
      const opt = item.options.find((o) => o.value === v);
      if (opt) radio.push({ key: item.key, prompt: item.prompt, label: opt.label });
    } else if (item.kind === "checkbox" && typeof v === "object") {
      const arr = (v as { values?: string[] }).values ?? [];
      if (arr.length > 0) checkboxCount++;
    } else if (item.kind === "text" && typeof v === "string" && v.trim().length > 0) {
      texts.push({ key: item.key, prompt: item.prompt, value: v.trim() });
    }
  }
  return { createdAt, likert, radio, texts, checkboxCount, textCount: texts.length };
}

/** @deprecated Use summarizeAttemptItems with explicit items array. */
export function summarizeAttempt(
  exercise: { introItems: Item[]; coreItems: Item[] } | { items: Item[] },
  payload: unknown,
  createdAt: Date,
): AttemptSummary {
  const items =
    "items" in exercise
      ? exercise.items
      : [...exercise.introItems, ...exercise.coreItems];
  return summarizeAttemptItems(items, payload, createdAt);
}
