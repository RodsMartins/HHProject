"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "idle" | "focus" | "break" | "done";

const PRESETS = [10, 15, 20, 25, 30, 45, 50];
const STORE = "hh_pomodoro_timer";

type Persisted = { phase: Phase; endAt: number | null; pausedRemaining: number | null; chosenMin: number };

function readPersisted(): Persisted | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return null;
    const p = JSON.parse(raw) as Persisted;
    if (p.phase !== "focus" && p.phase !== "break") return null; // ne restaure que les timers actifs
    return p;
  } catch {
    return null;
  }
}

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
  onComplete?: (chosenMin?: number) => void;
}) {
  // Restauration depuis localStorage (survit à la navigation / fermeture de page).
  const persisted = typeof window !== "undefined" ? readPersisted() : null;
  const [phase, setPhase] = useState<Phase>(persisted?.phase ?? "idle");
  const [endAt, setEndAt] = useState<number | null>(persisted?.endAt ?? null);
  const [pausedRemaining, setPausedRemaining] = useState<number | null>(persisted?.pausedRemaining ?? null);
  const [chosenMin, setChosenMin] = useState<number>(persisted?.chosenMin ?? durationMin);
  const [now, setNow] = useState(() => Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedFiredRef = useRef(false);

  const running = endAt !== null;

  // Persiste l'état à chaque changement (efface si idle/done).
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (phase === "focus" || phase === "break") {
      localStorage.setItem(STORE, JSON.stringify({ phase, endAt, pausedRemaining, chosenMin } satisfies Persisted));
    } else {
      localStorage.removeItem(STORE);
    }
  }, [phase, endAt, pausedRemaining, chosenMin]);

  // Temps restant calculé depuis l'horloge murale — corrige après veille/onglet en arrière-plan.
  const computeRemaining = useCallback(() => {
    if (endAt !== null) return Math.max(0, Math.ceil((endAt - now) / 1000));
    if (pausedRemaining !== null) return pausedRemaining;
    return chosenMin * 60;
  }, [endAt, pausedRemaining, now, chosenMin]);

  const remaining = computeRemaining();
  const total = (phase === "break" ? breakMin : chosenMin) * 60;
  const pct = total > 0 ? ((total - remaining) / total) * 100 : 0;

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

  useEffect(() => {
    if (endAt === null) return;
    if (remaining > 0) return;
    if (phase === "focus") {
      if (!completedFiredRef.current) {
        completedFiredRef.current = true;
        onComplete?.(chosenMin);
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
  }, [remaining, endAt, phase, breakMin, onComplete, chosenMin]);

  const start = () => {
    if (phase === "idle" || phase === "done") {
      setPhase("focus");
      completedFiredRef.current = false;
      setEndAt(Date.now() + chosenMin * 60_000);
      setPausedRemaining(null);
      return;
    }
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
  const showChooser = phase === "idle" && pausedRemaining === null;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-5 text-center">
      {/* Choix de la durée (avant de démarrer) */}
      {showChooser && (
        <div className="mb-4">
          <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">Durée du focus</div>
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setChosenMin(m)}
                className={`h-9 min-w-[3rem] rounded-lg border px-3 text-sm font-medium ${
                  chosenMin === m
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-white text-slate-700 hover:border-[var(--primary)]"
                }`}
              >
                {m} min
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500">
            <label htmlFor="pomo-custom">Autre :</label>
            <input
              id="pomo-custom"
              type="number"
              min={1}
              max={120}
              value={chosenMin}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                if (!Number.isNaN(n)) setChosenMin(Math.min(120, Math.max(1, n)));
              }}
              className="w-16 rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-center outline-none focus:border-[var(--primary)]"
            />
            <span>min</span>
          </div>
        </div>
      )}

      <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">
        {phase === "idle" && `Focus ${chosenMin} min`}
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
            {phase === "idle" && pausedRemaining === null ? "Démarrer" : "Reprendre"}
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
