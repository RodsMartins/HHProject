"use client";
import { useState } from "react";
import type { CheckboxOption } from "@/content/types";

export function CheckboxList({
  options,
  value,
  onChange,
  allowOther,
  otherValue,
  onOtherChange,
}: {
  options: CheckboxOption[];
  value?: string[];
  onChange?: (v: string[]) => void;
  allowOther?: boolean;
  otherValue?: string;
  onOtherChange?: (v: string) => void;
}) {
  const [local, setLocal] = useState<string[]>(value ?? []);
  const [other, setOther] = useState<string>(otherValue ?? "");
  const v = value ?? local;
  const toggle = (val: string) => {
    const next = v.includes(val) ? v.filter((x) => x !== val) : [...v, val];
    setLocal(next);
    onChange?.(next);
  };
  const setOtherText = (s: string) => {
    setOther(s);
    onOtherChange?.(s);
  };
  return (
    <div className="space-y-2">
      {options.map((o) => {
        const checked = v.includes(o.value);
        return (
          <label
            key={o.value}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 cursor-pointer transition ${
              checked
                ? "border-[var(--primary)] bg-[var(--primary)]/5"
                : "border-[var(--border)] bg-white hover:border-slate-400"
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                checked ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-slate-400 bg-white"
              }`}
              aria-hidden
            >
              {checked && (
                <svg viewBox="0 0 12 12" className="h-3 w-3 fill-none stroke-current stroke-[2]">
                  <path d="M2 6.5 5 9.5 10 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <input
              type="checkbox"
              className="sr-only"
              checked={checked}
              onChange={() => toggle(o.value)}
            />
            <span className="text-[15px] text-slate-800">{o.label}</span>
          </label>
        );
      })}
      {allowOther && (
        <div className="rounded-xl border border-[var(--border)] bg-white px-4 py-3">
          <label className="block text-xs text-slate-500 mb-1">Autre</label>
          <input
            type="text"
            value={other}
            onChange={(e) => setOtherText(e.target.value)}
            placeholder="Précisez…"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-slate-400"
          />
        </div>
      )}
    </div>
  );
}
