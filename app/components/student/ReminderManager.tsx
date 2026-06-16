"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DAY_LABELS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

type Frequency = "daily" | "every_2_days" | "twice_weekly";

export type ReminderView = {
  exerciseKey: string;
  exerciseTitle: string;
  frequency: string;
  timeOfDay: string;
  daysOfWeek: number[];
  description: string;
};

export function ReminderManager({ code, reminders }: { code: string; reminders: ReminderView[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Edit form state
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [timeOfDay, setTimeOfDay] = useState("18:00");
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([2, 4]);

  const startEdit = (r: ReminderView) => {
    setErr(null);
    setEditing(r.exerciseKey);
    const f = (["daily", "every_2_days", "twice_weekly"].includes(r.frequency)
      ? r.frequency
      : "twice_weekly") as Frequency;
    setFrequency(f);
    setTimeOfDay(r.timeOfDay);
    setDaysOfWeek(r.daysOfWeek.length > 0 ? r.daysOfWeek : [2, 4]);
  };

  const toggleDay = (d: number) =>
    setDaysOfWeek((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));

  const save = async (exerciseKey: string) => {
    setBusyKey(exerciseKey);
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
      setEditing(null);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusyKey(null);
    }
  };

  const remove = async (exerciseKey: string) => {
    setBusyKey(exerciseKey);
    setErr(null);
    try {
      const res = await fetch(`/s/${code}/api/schedule?exerciseKey=${encodeURIComponent(exerciseKey)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section className="mb-8">
      <h2 className="text-sm font-medium text-slate-700 mb-1">Mes rappels</h2>
      <p className="text-xs text-slate-400 mb-3">Modifie ou supprime tes rappels quand tu veux.</p>
      <div className="rounded-2xl border border-[var(--border)] bg-white divide-y divide-[var(--border)]">
        {reminders.map((r) => {
          const isEditing = editing === r.exerciseKey;
          const busy = busyKey === r.exerciseKey;
          return (
            <div key={r.exerciseKey} className="p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{r.exerciseTitle}</div>
                  {!isEditing && <div className="text-xs text-slate-500 truncate">{r.description}</div>}
                </div>
                {!isEditing && (
                  <div className="flex gap-3 text-xs flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(r)}
                      className="text-[var(--primary)] hover:underline"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(r.exerciseKey)}
                      disabled={busy}
                      className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                    >
                      Supprimer
                    </button>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="mt-3">
                  <div className="space-y-2 mb-3">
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
                        className={`w-full text-left rounded-xl border px-4 py-2.5 text-[14px] ${
                          frequency === o.v
                            ? "border-[var(--primary)] bg-[var(--primary)]/5"
                            : "border-[var(--border)] bg-white hover:border-slate-400"
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>

                  {frequency === "twice_weekly" && (
                    <div className="mb-3">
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

                  <div className="mb-3">
                    <label className="block text-xs text-slate-500 mb-1">À quelle heure ?</label>
                    <input
                      type="time"
                      value={timeOfDay}
                      onChange={(e) => setTimeOfDay(e.target.value)}
                      className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-base outline-none focus:border-[var(--primary)]"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      disabled={busy}
                      className="flex-1 inline-flex h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-slate-700 text-sm hover:bg-slate-50"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={() => save(r.exerciseKey)}
                      disabled={busy || (frequency === "twice_weekly" && daysOfWeek.length === 0)}
                      className="flex-1 inline-flex h-11 items-center justify-center rounded-xl bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary-hover)] disabled:opacity-50"
                    >
                      {busy ? "Enregistrement…" : "Enregistrer"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </section>
  );
}
