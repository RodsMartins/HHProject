import { meditation_respiration } from "./exercises/meditation_respiration";
import { loving_kindness } from "./exercises/loving_kindness";
import { exploration_valeurs } from "./exercises/exploration_valeurs";
import { point_de_choix } from "./exercises/point_de_choix";
import { defusion } from "./exercises/defusion";
import { contrat_acceptation } from "./exercises/contrat_acceptation";
import { contrat_pensees } from "./exercises/contrat_pensees";
import { pomodoro } from "./exercises/pomodoro";
import { priorisation } from "./exercises/priorisation";
import { profiles, getProfile } from "./profiles";
import { baseline } from "./baseline";
import type { Exercise, Item } from "./types";

export const exercises: Record<string, Exercise> = {
  meditation_respiration,
  loving_kindness,
  exploration_valeurs,
  point_de_choix,
  defusion,
  contrat_acceptation,
  contrat_pensees,
  pomodoro,
  priorisation,
};

export const exerciseList: Exercise[] = [
  meditation_respiration,
  loving_kindness,
  exploration_valeurs,
  point_de_choix,
  defusion,
  contrat_acceptation,
  contrat_pensees,
  pomodoro,
  priorisation,
];

export function getExerciseByKey(key: string): Exercise | undefined {
  return exercises[key];
}

export function getExercisesForProfile(profileKey: string): Exercise[] {
  const p = profiles.find((x) => x.key === profileKey);
  if (!p) return [];
  return p.exercises.map((k) => exercises[k]).filter(Boolean);
}

export function collectAllItems(): Array<{ exerciseKey: string; section: "intro" | "core"; item: Item }> {
  const out: Array<{ exerciseKey: string; section: "intro" | "core"; item: Item }> = [];
  for (const ex of exerciseList) {
    for (const it of ex.introItems) out.push({ exerciseKey: ex.key, section: "intro", item: it });
    for (const it of ex.coreItems) out.push({ exerciseKey: ex.key, section: "core", item: it });
  }
  return out;
}

export { profiles, getProfile, baseline };
export type { Exercise, Profile, ProfileKey, Item, BaselineSection } from "./types";
