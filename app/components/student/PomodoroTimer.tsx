"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "idle" | "focus" | "break" | "done";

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
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    o.start();
    o.stop(ctx.currentTime + 1.3);
  } catch {
    // ignore
  }
}

export function PomodoroTimer({
  durationMin = 25,
  breakMin = 5,
  onComplete,
}: {
  durationMin?: number;
  breakMin?: number;
  onComplete?: () => void;
}) {
  // Wall-clock based: endAt = timestamp when phase ends. Survives tab sleep / device sleep.
  const [phase, setPhase] = useState<Phase>("idle");
  const [endAt, setEndAt] = useState<number | null>(null);
  const [pausedRemaining, setPausedRemaining] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedFiredRef = useRef(false);

  const running = endAt !== null;

  // Compute remaining each render from wall clock — auto-corrects after sleep.
  const computeRemaining = useCallback(() => {
    if (endAt !== null) return Math.max(0, Math.ceil((endAt - now) / 1000));
    if (pausedRemaining !== null) return pausedRemaining;
    return durationMin * 60;
  }, [endAt, pausedRemaining, now, durationMin]);

  const remaining = computeRemaining();
  const total = (phase === "break" ? breakMin : durationMin) * 60;
  const pct = total > 0 ? ((total - remaining) / total) * 100 : 0;

  // Tick + phase transition. Also fires on visibilitychange to snap back fast after wake.
  useEffect(() => {
    if (!running) return;
    const tickNow = () => setNow(Date.now());
    intervalRef.current = setInterval(tickNow, 250);
    const onVis = () => {
      if (document.visibilityState === "visible") tickNow();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", tickNow);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", tickNow);
    };
  }, [running]);

  // Phase transition when remaining hits zero.
  useEffect(() => {
    if (endAt === null) return;
    if (remaining > 0) return;
    if (phase === "focus") {
      if (!completedFiredRef.current) {
        completedFiredRef.current = true;
        onComplete?.();
      }
      beep();
      if (breakMin > 0) {
        setPhase("break");
        setEndAt(Date.now() + breakMin * 60_000);
      } else {
        setPhase("done");
        setEndAt(null);
      }
    } else if (phase === "break") {
      beep();
      setPhase("done");
      setEndAt(null);
    }
  }, [remaining, endAt, phase, breakMin, onComplete]);

  const start = () => {
    if (phase === "idle" || phase === "done") {
      setPhase("focus");
      completedFiredRef.current = false;
      setEndAt(Date.now() + durationMin * 60_000);
      setPausedRemaining(null);
      return;
    }
    // Resume from pause: rebuild endAt from pausedRemaining
    if (pausedRemaining !== null) {
      setEndAt(Date.now() + pausedRemaining * 1000);
      setPausedRemaining(null);
    }
  };

  const pause = () => {
    if (endAt === null) return;
    const r = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    setPausedRemaining(r);
    setEndAt(null);
  };

  const reset = () => {
    setPhase("idle");
    setEndAt(null);
    setPausedRemaining(null);
    completedFiredRef.current = false;
  };

  const colorFocus = "#C99B5B";
  const colorBreak = "#5B8C6E";
  const color = phase === "break" ? colorBreak : colorFocus;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-5 text-center">
      <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">
        {phase === "idle" && `Focus ${durationMin} min`}
        {phase === "focus" && "Focus en cours"}
        {phase === "break" && `Pause ${breakMin} min`}
        {phase === "done" && "Terminé !"}
      </div>
      <div className="font-serif tabular-nums" style={{ fontSize: 64, color }}>{fmt(remaining)}</div>
      <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full transition-[width]" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="mt-4 flex justify-center gap-3">
        {!running && phase !== "done" && (
          <button
            type="button"
            onClick={start}
            className="inline-flex h-11 px-6 items-center justify-center rounded-xl bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary-hover)]"
          >
            {phase === "idle" ? "Démarrer" : "Reprendre"}
          </button>
        )}
        {running && (
          <button
            type="button"
            onClick={pause}
            className="inline-flex h-11 px-6 items-center justify-center rounded-xl bg-white border border-[var(--border)] text-slate-800 text-sm font-medium hover:bg-slate-50"
          >
            Pause
          </button>
        )}
        {(phase !== "idle" || pausedRemaining !== null) && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 px-4 items-center justify-center rounded-xl text-slate-600 text-sm hover:bg-slate-50"
          >
            Réinitialiser
          </button>
        )}
      </div>
      {phase === "done" && (
        <p className="mt-3 text-sm text-[var(--success)]">Bravo ! Session terminée.</p>
      )}
    </div>
  );
}
