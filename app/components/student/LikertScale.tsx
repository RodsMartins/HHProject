"use client";
import { useState } from "react";

export function LikertScale({
  name,
  scale = 4,
  min = 1,
  labels,
  value,
  onChange,
}: {
  name: string;
  scale?: number;
  min?: number;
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
  const points = Array.from({ length: scale - min + 1 }, (_, i) => min + i);
  // Beaucoup de points (ex. 0–10) : grille qui s'enroule ; sinon rangée pleine largeur.
  const many = points.length > 6;
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 mb-2 px-1">
        <span>{labels[0]}</span>
        <span>{labels[1]}</span>
      </div>
      <div className={many ? "grid grid-cols-6 gap-1.5 sm:grid-cols-11" : "flex gap-2"}>
        {points.map((n) => {
          const selected = v === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => set(n)}
              className={`h-11 rounded-xl border text-base font-medium transition ${many ? "" : "flex-1 h-12"} ${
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
