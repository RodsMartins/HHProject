"use client";
import { useState } from "react";

type Placement = { id: string; x: number; y: number };

export function TwoAxis({
  items,
  xLabel,
  yLabel,
  value,
  onChange,
}: {
  items: { id: string; label: string }[];
  xLabel: [string, string];
  yLabel: [string, string];
  value?: Placement[];
  onChange?: (v: Placement[]) => void;
}) {
  const [local, setLocal] = useState<Placement[]>(value ?? []);
  const v = value ?? local;

  const move = (id: string, x: number, y: number) => {
    const next = [...v.filter((p) => p.id !== id), { id, x, y }];
    setLocal(next);
    onChange?.(next);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        Pour chaque action, glisse le curseur entre <strong>{xLabel[0]}</strong> et <strong>{xLabel[1]}</strong>.
      </p>
      <div className="space-y-3">
        {items.map((it) => {
          const cur = v.find((p) => p.id === it.id);
          const x = cur?.x ?? 50;
          return (
            <div key={it.id} className="rounded-xl border border-[var(--border)] bg-white p-3">
              <div className="text-[15px] text-slate-800 mb-2">{it.label}</div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{xLabel[0]}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={x}
                  onChange={(e) => move(it.id, parseInt(e.target.value, 10), 50)}
                  className="flex-1 accent-[var(--primary)]"
                />
                <span>{xLabel[1]}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
