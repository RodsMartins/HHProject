"use client";
import { useState } from "react";

export function FreeTextBlock({
  rows = 4,
  placeholder,
  value,
  onChange,
}: {
  rows?: number;
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  const [local, setLocal] = useState(value ?? "");
  const v = value ?? local;
  return (
    <textarea
      value={v}
      onChange={(e) => {
        setLocal(e.target.value);
        onChange?.(e.target.value);
      }}
      rows={rows}
      placeholder={placeholder}
      className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] text-slate-800 outline-none focus:border-[var(--primary)] placeholder:text-slate-400"
    />
  );
}
