import { db } from "./db";
import { contentOverride } from "./schema";
import { and, eq, sql } from "drizzle-orm";

export type OverrideInput = {
  scope: string;
  scopeKey: string;
  field: string;
  default: string;
  value: string;
};

/**
 * Upsert overrides. If new value === default, delete the override row instead.
 */
export async function saveOverridesBatch(
  inputs: OverrideInput[],
  updatedBy: string,
): Promise<void> {
  for (const i of inputs) {
    if (i.value === i.default || i.value.trim() === "") {
      await db
        .delete(contentOverride)
        .where(
          and(
            eq(contentOverride.scope, i.scope),
            eq(contentOverride.scopeKey, i.scopeKey),
            eq(contentOverride.field, i.field),
          ),
        );
    } else {
      await db
        .insert(contentOverride)
        .values({
          scope: i.scope,
          scopeKey: i.scopeKey,
          field: i.field,
          value: i.value,
          updatedBy,
        })
        .onConflictDoUpdate({
          target: [contentOverride.scope, contentOverride.scopeKey, contentOverride.field],
          set: { value: i.value, updatedBy, updatedAt: sql`now()` },
        });
    }
  }
}

/**
 * Parse FormData entries with name format `ov::<scope>::<scopeKey>::<field>::<default-b64>`
 * into structured inputs.
 */
export function parseOverrideForm(formData: FormData): OverrideInput[] {
  const out: OverrideInput[] = [];
  for (const [name, val] of formData.entries()) {
    if (!name.startsWith("ov::")) continue;
    if (typeof val !== "string") continue;
    const parts = name.split("::");
    if (parts.length < 5) continue;
    const [, scope, scopeKey, field, defaultB64] = parts;
    let def = "";
    try {
      def = Buffer.from(defaultB64, "base64url").toString("utf-8");
    } catch {
      def = "";
    }
    out.push({ scope, scopeKey, field, default: def, value: val });
  }
  return out;
}

export function fieldName(
  scope: string,
  scopeKey: string,
  field: string,
  defaultValue: string,
): string {
  const b64 = Buffer.from(defaultValue, "utf-8").toString("base64url");
  return `ov::${scope}::${scopeKey}::${field}::${b64}`;
}
