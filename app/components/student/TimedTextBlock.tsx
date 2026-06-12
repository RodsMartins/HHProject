"use client";
import { useEffect, useRef, useState } from "react";

function fmt(s: number): string {
  if (s < 0) s = 0;
  const m = Math.floor(s / 60);
  const ss = (s % 60).toString().padStart(2, "0");
  return `${m}:${ss}`;
}

function beep() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 660;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    o.start();
    o.stop(ctx.currentTime + 1.0);
  } catch {
    // ignore
  }
}

export function TimedTextBlock({
  rows = 6,
  placeholder,
  value,
  onChange,
  defaultMin,
  choices,
}: {
  rows?: number;
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;
  defaultMin: number;
  choices: number[];
}) {
  const [local, setLocal] = useState(value ?? "");
  const v = value ?? local;
  const [durationMin, setDurationMin] = useState(defaultMin);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [expired, setExpired] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const start = () => {
    setRemaining(durationMin * 60);
    setExpired(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setRemaining((s) => {
        if (s === null) return null;
        if (s <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = null;
          setExpired(true);
          beep();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    setTimeout(() => taRef.current?.focus(), 50);
  };

  const stop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRemaining(null);
    setExpired(false);
  };

  const running = remaining !== null && !expired;

  return (
    <div className="space-y-3">
      {remaining === null ? (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3">
          <span className="text-sm text-slate-700">Durée d'écriture :</span>
          <select
            value={durationMin}
            onChange={(e) => setDurationMin(parseInt(e.target.value, 10))}
            className="rounded-lg border border-[var(--border)] bg-white px-2 py-1.5 text-sm"
          >
            {choices.map((c) => (
              <option key={c} value={c}>{c} min</option>
            ))}
          </select>
          <button
            type="button"
            onClick={start}
            className="ml-auto inline-flex h-9 items-center px-3 rounded-lg bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary-hover)]"
          >
            Démarrer
          </button>
        </div>
      ) : (
        <div
          className={`flex items-center justify-between rounded-xl border p-3 ${
            expired
              ? "border-[var(--accent)]/40 bg-[var(--accent)]/10"
              : "border-[var(--primary)]/30 bg-[var(--primary)]/5"
          }`}
        >
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              {expired ? "Temps écoulé" : "Temps restant"}
            </div>
            <div className={`font-serif tabular-nums ${expired ? "text-[var(--accent)]" : "text-[var(--primary)]"}`} style={{ fontSize: 28 }}>
              {expired ? "00:00" : fmt(remaining ?? 0)}
            </div>
            {expired && (
              <div className="text-xs text-slate-600 mt-0.5">
                Tu peux continuer à écrire si tu veux.
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={stop}
            className="text-xs text-slate-500 hover:text-[var(--primary)] hover:underline"
          >
            {running ? "Arrêter" : "Recommencer"}
          </button>
        </div>
      )}
      <textarea
        ref={taRef}
        value={v}
        onChange={(e) => {
          setLocal(e.target.value);
          onChange?.(e.target.value);
        }}
        rows={rows}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] text-slate-800 outline-none focus:border-[var(--primary)] placeholder:text-slate-400"
      />
    </div>
  );
}
