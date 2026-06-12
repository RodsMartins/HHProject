"use client";
import { useEffect, useRef, useState } from "react";

function fmt(s: number): string {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${ss}`;
}

export function AudioPlayer({
  audioKey,
  title,
  durationS,
  onListened,
}: {
  audioKey: string;
  title: string;
  durationS?: number;
  onListened?: () => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(durationS ?? 0);
  const [err, setErr] = useState<string | null>(null);
  const [listenedFired, setListenedFired] = useState(false);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const onTime = () => {
      setCur(a.currentTime);
      if (!listenedFired && a.duration > 0 && a.currentTime / a.duration > 0.85) {
        setListenedFired(true);
        onListened?.();
      }
    };
    const onLoaded = () => setDur(a.duration);
    const onEnd = () => setPlaying(false);
    const onError = () => setErr("Audio indisponible — l'admin n'a pas encore importé ce fichier.");
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onLoaded);
    a.addEventListener("ended", onEnd);
    a.addEventListener("error", onError);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onLoaded);
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("error", onError);
    };
  }, [listenedFired, onListened]);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      a.play().then(() => setPlaying(true)).catch(() => setErr("Lecture impossible."));
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  const restart = () => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = 0;
  };

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = parseFloat(e.target.value);
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-[15px] font-medium text-slate-900">{title}</div>
          <div className="text-xs text-slate-500">
            {fmt(cur)} / {fmt(dur)}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={restart}
            className="h-10 w-10 rounded-full border border-[var(--border)] text-slate-600 hover:bg-slate-50"
            aria-label="Recommencer"
          >
            ↺
          </button>
          <button
            type="button"
            onClick={toggle}
            className="h-10 w-10 rounded-full bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]"
            aria-label={playing ? "Pause" : "Lecture"}
          >
            {playing ? "❚❚" : "▶"}
          </button>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={isFinite(dur) && dur > 0 ? dur : 1}
        value={cur}
        step={0.1}
        onChange={seek}
        className="w-full accent-[var(--primary)]"
      />
      {err && <p className="mt-2 text-xs text-amber-700">{err}</p>}
      <audio ref={ref} preload="metadata" src={`/audio/${audioKey}`} />
    </div>
  );
}
