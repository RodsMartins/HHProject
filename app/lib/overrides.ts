import { cache } from "react";
import { db } from "./db";
import { contentOverride } from "./schema";

export type OverrideMap = Map<string, string>;

function makeKey(scope: string, scopeKey: string, field: string): string {
  return `${scope}|${scopeKey}|${field}`;
}

export const loadOverrides = cache(async (): Promise<OverrideMap> => {
  const rows = await db.select().from(contentOverride);
  const m = new Map<string, string>();
  for (const r of rows) m.set(makeKey(r.scope, r.scopeKey, r.field), r.value);
  return m;
});

export function ov(
  overrides: OverrideMap,
  scope: string,
  scopeKey: string,
  field: string,
  fallback: string,
): string {
  return overrides.get(makeKey(scope, scopeKey, field)) ?? fallback;
}

export function ovOpt(
  overrides: OverrideMap,
  scope: string,
  scopeKey: string,
  field: string,
  fallback: string | undefined,
): string | undefined {
  const v = overrides.get(makeKey(scope, scopeKey, field));
  if (v !== undefined) return v;
  return fallback;
}
