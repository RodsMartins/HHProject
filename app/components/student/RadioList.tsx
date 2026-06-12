"use client";
import { useState } from "react";
import type { CheckboxOption } from "@/content/types";

export function RadioList({
  options,
  value,
  onChange,
}: {
  options: CheckboxOption[];
  value?: string;
  onChange?: (v: string) => void;
}) {
  const [local, setLocal] = useState<string | undefined>(value);
  const v = value ?? local;
  const set = (val: string) => {
    setLocal(val);
    onChange?.(val);
  };
  return (
    <div className="space-y-2">
      {options.map((o) => {
        const sel = v === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => set(o.value)}
            className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
              sel
                ? "border-[var(--primary)] bg-[var(--primary)]/5"
                : "border-[var(--border)] bg-white hover:border-slate-400"
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                sel ? "border-[var(--primary)]" : "border-slate-400"
              }`}
              aria-hidden
            >
              {sel && <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />}
            </span>
            <span className="text-[15px] text-slate-800">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
