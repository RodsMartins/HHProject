import { cache } from "react";
import { profiles as defaultProfiles } from "@/content/profiles";
import { baseline as defaultBaseline } from "@/content/baseline";
import { exercises as defaultExercises, exerciseList as defaultExerciseList } from "@/content";
import type {
  BaselineSection,
  Exercise,
  Item,
  Profile,
} from "@/content/types";
import { loadOverrides, ov, ovOpt, type OverrideMap } from "./overrides";
import { loadCustomExercises, rowToExercise } from "./custom-exercises";

export const defaultLanding = {
  title: "Bienvenue",
  body:
    "Nous allons commencer par une brève explication du programme et quelques questions sur votre expérience avec la procrastination.\n\nCe programme est anonyme. Vos réponses sont enregistrées pour une étude de recherche en master de psychologie.",
};

function resolveItem(item: Item, scopeKey: string, o: OverrideMap): Item {
  switch (item.kind) {
    case "info":
      return {
        ...item,
        title: ovOpt(o, "item", scopeKey, "title", item.title),
        body: ov(o, "item", scopeKey, "body", item.body),
      };
    case "likert":
      return {
        ...item,
        prompt: ov(o, "item", scopeKey, "prompt", item.prompt),
        labels: [
          ov(o, "item", scopeKey, "labels.0", item.labels[0]),
          ov(o, "item", scopeKey, "labels.1", item.labels[1]),
        ],
      };
    case "checkbox": {
      const multiStr = o.get(`item|${scopeKey}|multiple`);
      const multiple = multiStr === undefined ? item.multiple : multiStr === "true";
      return {
        ...item,
        prompt: ov(o, "item", scopeKey, "prompt", item.prompt),
        multiple,
        options: item.options.map((opt) => ({
          ...opt,
          label: ov(o, "item", scopeKey, `option.${opt.value}`, opt.label),
        })),
      };
    }
    case "radio":
      return {
        ...item,
        prompt: ov(o, "item", scopeKey, "prompt", item.prompt),
        options: item.options.map((opt) => ({
          ...opt,
          label: ov(o, "item", scopeKey, `option.${opt.value}`, opt.label),
        })),
      };
    case "text":
      return {
        ...item,
        prompt: ov(o, "item", scopeKey, "prompt", item.prompt),
        placeholder: ovOpt(o, "item", scopeKey, "placeholder", item.placeholder),
      };
    case "audio":
      return {
        ...item,
        title: ov(o, "item", scopeKey, "title", item.title),
        body: ovOpt(o, "item", scopeKey, "body", item.body),
      };
    case "two_axis":
      return {
        ...item,
        prompt: ov(o, "item", scopeKey, "prompt", item.prompt),
        xLabel: [
          ov(o, "item", scopeKey, "xLabel.0", item.xLabel[0]),
          ov(o, "item", scopeKey, "xLabel.1", item.xLabel[1]),
        ],
        yLabel: [
          ov(o, "item", scopeKey, "yLabel.0", item.yLabel[0]),
          ov(o, "item", scopeKey, "yLabel.1", item.yLabel[1]),
        ],
        items: item.items.map((it) => ({
          ...it,
          label: ov(o, "item", scopeKey, `option.${it.id}`, it.label),
        })),
      };
    case "pomodoro_timer":
    case "contract_form":
    case "task_list":
    case "step_break":
      return item;
  }
}

function resolveExercise(ex: Exercise, o: OverrideMap): Exercise {
  return {
    ...ex,
    title: ov(o, "exercise", ex.key, "title", ex.title),
    objective: ov(o, "exercise", ex.key, "objective", ex.objective),
    rationale: ov(o, "exercise", ex.key, "rationale", ex.rationale),
    duration: ovOpt(o, "exercise", ex.key, "duration", ex.duration),
    introItems: ex.introItems.map((it) => resolveItem(it, `${ex.key}.intro.${it.key}`, o)),
    coreItems: ex.coreItems.map((it) => resolveItem(it, `${ex.key}.core.${it.key}`, o)),
  };
}

function resolveProfile(p: Profile, o: OverrideMap): Profile {
  return {
    ...p,
    name: ov(o, "profile", p.key, "name", p.name),
    tagline: ov(o, "profile", p.key, "tagline", p.tagline),
    description: ov(o, "profile", p.key, "description", p.description),
  };
}

function resolveBaselineSection(s: BaselineSection, o: OverrideMap): BaselineSection {
  const sKey = `baseline.${s.key}`;
  return {
    ...s,
    title: ovOpt(o, "section", sKey, "title", s.title),
    intro: ovOpt(o, "section", sKey, "intro", s.intro),
    items: s.items.map((it) => resolveItem(it, `${sKey}.${it.key}`, o)),
  };
}

export const getResolvedContent = cache(async () => {
  const o = await loadOverrides();
  const customRows = await loadCustomExercises();
  const customByProfile = new Map<string, string[]>();
  const customExercises: Exercise[] = [];
  for (const row of customRows) {
    const ex = rowToExercise(row);
    if (!ex) continue;
    customExercises.push(ex);
    for (const pk of row.profileKeys ?? []) {
      const arr = customByProfile.get(pk) ?? [];
      arr.push(row.key);
      customByProfile.set(pk, arr);
    }
  }
  const resolvedHardcoded = defaultExerciseList.map((e) => resolveExercise(e, o));
  const resolvedCustom = customExercises.map((e) => resolveExercise(e, o));
  const resolvedExercises = [...resolvedHardcoded, ...resolvedCustom];
  const profiles = defaultProfiles.map((p) => {
    const extra = customByProfile.get(p.key) ?? [];
    const merged: Profile = { ...resolveProfile(p, o), exercises: [...p.exercises, ...extra] };
    return merged;
  });
  return {
    exercises: resolvedExercises,
    exerciseMap: Object.fromEntries(resolvedExercises.map((e) => [e.key, e])) as Record<string, Exercise>,
    profiles,
    baseline: defaultBaseline.map((s) => resolveBaselineSection(s, o)),
    landing: {
      title: ov(o, "global", "landing", "title", defaultLanding.title),
      body: ov(o, "global", "landing", "body", defaultLanding.body),
    },
  };
});

export async function getResolvedExercise(key: string): Promise<Exercise | undefined> {
  const c = await getResolvedContent();
  return c.exerciseMap[key];
}

export async function getResolvedProfile(key: string): Promise<Profile | undefined> {
  const c = await getResolvedContent();
  return c.profiles.find((p) => p.key === key);
}

export async function getExercisesForProfileResolved(profileKey: string): Promise<Exercise[]> {
  const c = await getResolvedContent();
  const p = c.profiles.find((x) => x.key === profileKey);
  if (!p) return [];
  return p.exercises.map((k) => c.exerciseMap[k]).filter(Boolean);
}

export { defaultProfiles, defaultBaseline, defaultExercises, defaultExerciseList };
