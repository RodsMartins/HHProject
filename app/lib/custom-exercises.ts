import { cache } from "react";
import { db } from "./db";
import { customExercise } from "./schema";
import { eq, asc } from "drizzle-orm";
import type { Exercise, Item } from "@/content/types";

export type CustomExerciseRow = {
  id: string;
  key: string;
  spec: unknown;
  profileKeys: string[] | null;
  featured: boolean | null;
  ordering: number | null;
  enabled: boolean | null;
};

function isValidSpec(s: unknown): s is {
  title: string;
  theme: string;
  duration?: string;
  objective: string;
  rationale: string;
  introItems: Item[];
  coreItems: Item[];
  featuredForHome?: boolean;
} {
  if (!s || typeof s !== "object") return false;
  const o = s as Record<string, unknown>;
  return (
    typeof o.title === "string" &&
    typeof o.theme === "string" &&
    typeof o.objective === "string" &&
    typeof o.rationale === "string" &&
    Array.isArray(o.introItems) &&
    Array.isArray(o.coreItems)
  );
}

export function rowToExercise(row: CustomExerciseRow): Exercise | null {
  if (!isValidSpec(row.spec)) return null;
  return {
    key: row.key,
    title: row.spec.title,
    theme: row.spec.theme,
    duration: row.spec.duration,
    objective: row.spec.objective,
    rationale: row.spec.rationale,
    introItems: row.spec.introItems,
    coreItems: row.spec.coreItems,
    featuredForHome: row.featured ?? false,
  };
}

export const loadCustomExercises = cache(async (): Promise<CustomExerciseRow[]> => {
  const rows = await db
    .select()
    .from(customExercise)
    .where(eq(customExercise.enabled, true))
    .orderBy(asc(customExercise.ordering), asc(customExercise.createdAt));
  return rows.map((r) => ({
    id: r.id,
    key: r.key,
    spec: r.spec,
    profileKeys: r.profileKeys,
    featured: r.featured,
    ordering: r.ordering,
    enabled: r.enabled,
  }));
});

export const loadAllCustomExercises = cache(async (): Promise<CustomExerciseRow[]> => {
  const rows = await db.select().from(customExercise).orderBy(asc(customExercise.ordering), asc(customExercise.createdAt));
  return rows.map((r) => ({
    id: r.id,
    key: r.key,
    spec: r.spec,
    profileKeys: r.profileKeys,
    featured: r.featured,
    ordering: r.ordering,
    enabled: r.enabled,
  }));
});

export async function getCustomExerciseByKey(key: string): Promise<CustomExerciseRow | null> {
  const rows = await db.select().from(customExercise).where(eq(customExercise.key, key)).limit(1);
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    key: r.key,
    spec: r.spec,
    profileKeys: r.profileKeys,
    featured: r.featured,
    ordering: r.ordering,
    enabled: r.enabled,
  };
}

export function isValidExerciseKey(key: string): boolean {
  return /^[a-z][a-z0-9_]{2,40}$/.test(key);
}
