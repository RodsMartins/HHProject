"use client";
import { useState } from "react";

export function LikertScale({
  name,
  scale = 4,
  labels,
  value,
  onChange,
}: {
  name: string;
  scale?: 4 | 5;
  labels: [string, string];
  value?: number;
  onChange?: (v: number) => void;
}) {
  const [local, setLocal] = useState<number | undefined>(value);
  const v = value ?? local;
  const set = (n: number) => {
    setLocal(n);
    onChange?.(n);
  };
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 mb-2 px-1">
        <span>{labels[0]}</span>
        <span>{labels[1]}</span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: scale }).map((_, i) => {
          const n = i + 1;
          const selected = v === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => set(n)}
              className={`flex-1 h-12 rounded-xl border text-base font-medium transition ${
                selected
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-white text-slate-700 hover:border-slate-400"
              }`}
              aria-label={`${name} ${n}`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
