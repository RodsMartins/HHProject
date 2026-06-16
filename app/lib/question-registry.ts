import { getResolvedContent } from "./resolve-content";
import type { Item } from "@/content/types";

export type QuestionSpec = {
  scope: "baseline" | "exercise";
  exerciseKey: string; // 'baseline' for baseline section
  sectionKey: string; // baseline section key OR 'intro' | 'core'
  itemKey: string;
  prompt: string;
  kind: Item["kind"];
  options?: Map<string, string>;
  scale?: number;
  labels?: [string, string];
};

export type QuestionRegistry = {
  byItemKey: Map<string, QuestionSpec[]>;
  all: QuestionSpec[];
};

function specFromItem(
  item: Item,
  scope: "baseline" | "exercise",
  exerciseKey: string,
  sectionKey: string,
): QuestionSpec | null {
  const base = { scope, exerciseKey, sectionKey, itemKey: item.key, kind: item.kind };
  switch (item.kind) {
    case "info":
    case "pomodoro_timer":
    case "contract_form":
    case "task_list":
    case "step_break":
      return null;
    case "likert":
      return { ...base, prompt: item.prompt, scale: item.scale, labels: item.labels };
    case "checkbox":
    case "radio":
      return {
        ...base,
        prompt: item.prompt,
        options: new Map(item.options.map((o) => [o.value, o.label])),
      };
    case "text":
      return { ...base, prompt: item.prompt };
    case "audio":
      return { ...base, prompt: item.title };
    case "two_axis":
      return {
        ...base,
        prompt: item.prompt,
        options: new Map(item.items.map((i) => [i.id, i.label])),
      };
  }
}

export async function buildQuestionRegistry(): Promise<QuestionRegistry> {
  const content = await getResolvedContent();
  const all: QuestionSpec[] = [];
  for (const section of content.baseline) {
    for (const it of section.items) {
      const s = specFromItem(it, "baseline", "baseline", section.key);
      if (s) all.push(s);
    }
  }
  for (const ex of content.exercises) {
    for (const it of ex.introItems) {
      const s = specFromItem(it, "exercise", ex.key, "intro");
      if (s) all.push(s);
    }
    for (const it of ex.coreItems) {
      const s = specFromItem(it, "exercise", ex.key, "core");
      if (s) all.push(s);
    }
  }
  const byItemKey = new Map<string, QuestionSpec[]>();
  for (const s of all) {
    const arr = byItemKey.get(s.itemKey) ?? [];
    arr.push(s);
    byItemKey.set(s.itemKey, arr);
  }
  return { byItemKey, all };
}

export function findSpec(
  registry: QuestionRegistry,
  itemKey: string,
  exerciseKey: string | null | undefined,
): QuestionSpec | undefined {
  const candidates = registry.byItemKey.get(itemKey);
  if (!candidates || candidates.length === 0) return undefined;
  if (candidates.length === 1) return candidates[0];
  if (exerciseKey) {
    const m = candidates.find((c) => c.exerciseKey === exerciseKey);
    if (m) return m;
  }
  return candidates[0];
}

export function formatAnswerLabel(spec: QuestionSpec | undefined, answer: unknown): string {
  if (answer === null || answer === undefined) return "";
  if (!spec) {
    if (typeof answer === "object") return JSON.stringify(answer);
    return String(answer);
  }
  switch (spec.kind) {
    case "likert":
      if (typeof answer === "number") return `${answer}/${spec.scale ?? "?"}`;
      return String(answer);
    case "radio": {
      const v = typeof answer === "string" ? answer : "";
      return spec.options?.get(v) ?? v;
    }
    case "checkbox": {
      const obj = (answer ?? {}) as { values?: string[]; other?: string };
      const vals = obj.values ?? [];
      const labels = vals.map((v) => spec.options?.get(v) ?? v);
      if (obj.other && obj.other.trim().length > 0) labels.push(`Autre: ${obj.other}`);
      return labels.join(" | ");
    }
    case "text":
      return typeof answer === "string" ? answer : JSON.stringify(answer);
    case "audio": {
      const o = (answer ?? {}) as { listened?: boolean };
      return o.listened ? "écouté" : "non écouté";
    }
    case "two_axis": {
      if (!Array.isArray(answer)) return JSON.stringify(answer);
      return (answer as { id: string; x: number; y: number }[])
        .map((p) => `${spec.options?.get(p.id) ?? p.id}=${p.x}`)
        .join(" | ");
    }
  }
  return JSON.stringify(answer);
}
