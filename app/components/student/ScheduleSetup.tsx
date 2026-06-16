"use client";
import { useState } from "react";

const DAY_LABELS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

type Frequency = "daily" | "every_2_days" | "twice_weekly";

export function ScheduleSetup({
  code,
  exerciseKey,
  exerciseTitle,
  onDone,
  onSkip,
}: {
  code: string;
  exerciseKey: string;
  exerciseTitle: string;
  onDone: () => void;
  onSkip: () => void;
}) {
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [timeOfDay, setTimeOfDay] = useState("18:00");
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([2, 4]); // default Tue+Thu for twice_weekly
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const toggleDay = (d: number) => {
    setDaysOfWeek((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  };

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const body: Record<string, unknown> = {
        exerciseKey,
        frequency,
        timeOfDay,
        startsAt: new Date().toISOString(),
      };
      if (frequency === "twice_weekly") body.daysOfWeek = daysOfWeek;
      const res = await fetch(`/s/${code}/api/schedule`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--accent)]/30 bg-amber-50/40 p-5 my-4">
      <h3 className="font-serif text-xl text-slate-900 mb-2">Programme un rappel</h3>
      <p className="text-sm text-slate-600 mb-4">
        À quelle fréquence aimerais-tu pratiquer <strong>{exerciseTitle}</strong> ?<br />
        Nous transmettrons cette info à l&apos;équipe de recherche qui pourra t&apos;envoyer un rappel.
        {" "}Tu pourras ensuite les modifier dans ta page d&apos;accueil.
      </p>

      <div className="space-y-2 mb-4">
        {(
          [
            { v: "daily", label: "Chaque jour" },
            { v: "every_2_days", label: "Tous les 2 jours" },
            { v: "twice_weekly", label: "1 fois par semaine (minimum)" },
          ] as { v: Frequency; label: string }[]
        ).map((o) => (
          <button
            key={o.v}
            type="button"
            onClick={() => setFrequency(o.v)}
            className={`w-full text-left rounded-xl border px-4 py-3 text-[15px] ${
              frequency === o.v ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white hover:border-slate-400"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {frequency === "twice_weekly" && (
        <div className="mb-4">
          <label className="block text-xs text-slate-500 mb-2">Quels jours ?</label>
          <div className="flex gap-1.5">
            {DAY_LABELS.map((lbl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggleDay(i)}
                className={`flex-1 h-10 rounded-lg border text-xs ${
                  daysOfWeek.includes(i)
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-white text-slate-700"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4">
        <label className="block text-xs text-slate-500 mb-1">À quelle heure ?</label>
        <input
          type="time"
          value={timeOfDay}
          onChange={(e) => setTimeOfDay(e.target.value)}
          className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-base outline-none focus:border-[var(--primary)]"
        />
      </div>

      {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSkip}
          disabled={busy}
          className="flex-1 inline-flex h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-slate-700 text-sm hover:bg-slate-50"
        >
          Plus tard
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={busy || (frequency === "twice_weekly" && daysOfWeek.length === 0)}
          className="flex-1 inline-flex h-11 items-center justify-center rounded-xl bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {busy ? "Enregistrement…" : "Programmer"}
        </button>
      </div>
    </div>
  );
}
