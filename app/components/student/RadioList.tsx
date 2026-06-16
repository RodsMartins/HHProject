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
            className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
              sel
                ? "border-[var(--primary)] bg-[var(--primary)]/5"
                : "border-[var(--border)] bg-white hover:border-slate-400"
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                sel ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-slate-400 bg-white"
              }`}
              aria-hidden
            >
              {sel && (
                <svg viewBox="0 0 12 12" className="h-3 w-3 fill-none stroke-current stroke-[2]">
                  <path d="M2 6.5 5 9.5 10 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span className="text-[15px] text-slate-800">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
