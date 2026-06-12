import type { Item } from "@/content/types";

export type AttemptSummary = {
  createdAt: Date;
  likert: { key: string; prompt: string; value: number; max: number }[];
  radio: { key: string; prompt: string; label: string }[];
  checkboxCount: number;
  textCount: number;
};

export function summarizeAttemptItems(
  items: Item[],
  payload: unknown,
  createdAt: Date,
): AttemptSummary {
  const findItem = (key: string) => items.find((i) => i.key === key);
  const likert: AttemptSummary["likert"] = [];
  const radio: AttemptSummary["radio"] = [];
  let checkboxCount = 0;
  let textCount = 0;
  const p = (payload ?? {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(p)) {
    const item = findItem(k);
    if (!item) continue;
    if (item.kind === "likert" && typeof v === "number") {
      likert.push({ key: k, prompt: item.prompt, value: v, max: item.scale });
    } else if (item.kind === "radio" && typeof v === "string") {
      const opt = item.options.find((o) => o.value === v);
      if (opt) radio.push({ key: k, prompt: item.prompt, label: opt.label });
    } else if (item.kind === "checkbox" && v && typeof v === "object") {
      const arr = (v as { values?: string[] }).values ?? [];
      if (arr.length > 0) checkboxCount++;
    } else if (item.kind === "text" && typeof v === "string" && v.trim().length > 0) {
      textCount++;
    }
  }
  return { createdAt, likert, radio, checkboxCount, textCount };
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
