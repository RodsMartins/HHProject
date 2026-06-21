"use client";
import { useEffect, useState } from "react";
import { TASK_COLORS } from "@/lib/task-colors";

type Task = {
  id: string;
  text: string;
  priority: "P1" | "P2" | "P3";
  color: string | null;
  dueDate: string | null;
  doneAt: string | null;
  createdAt: string;
};

const PRIORITY_COLOR: Record<Task["priority"], string> = {
  P1: "#B45656",
  P2: "#C99B5B",
  P3: "#94A3B8",
};

const PRIORITY_LABEL: Record<Task["priority"], string> = {
  P1: "P1 — Urgent et important",
  P2: "P2 — Important",
  P3: "P3 — Optionnel",
};

export function TaskListEditor({ code }: { code: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newText, setNewText] = useState("");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("P2");
  const [newColor, setNewColor] = useState<string>(TASK_COLORS[0].value);
  const [busy, setBusy] = useState(false);
  const [showDone, setShowDone] = useState(false);

  const reload = async () => {
    setLoading(true);
    const res = await fetch(`/s/${code}/api/tasks-list`, { cache: "no-store" });
    if (res.ok) {
      const j = (await res.json()) as { tasks: Task[] };
      setTasks(j.tasks);
    }
    setLoading(false);
  };

  useEffect(() => {
    reload();
  }, []);

  const add = async () => {
    const text = newText.trim();
    if (!text) return;
    setBusy(true);
    const res = await fetch(`/s/${code}/api/task`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, priority: newPriority, color: newColor }),
    });
    setBusy(false);
    if (res.ok) {
      setNewText("");
      setNewPriority("P2");
      await reload();
    }
  };

  const changeColor = async (t: Task, color: string) => {
    await fetch(`/s/${code}/api/task/${t.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ color }),
    });
    await reload();
  };

  const toggleDone = async (t: Task) => {
    await fetch(`/s/${code}/api/task/${t.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ done: !t.doneAt }),
    });
    await reload();
  };

  const changePriority = async (t: Task, p: Task["priority"]) => {
    await fetch(`/s/${code}/api/task/${t.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ priority: p }),
    });
    await reload();
  };

  const removeTask = async (t: Task) => {
    if (!confirm(`Supprimer définitivement « ${t.text} » ?`)) return;
    await fetch(`/s/${code}/api/task/${t.id}`, { method: "DELETE" });
    await reload();
  };

  const active = tasks.filter((t) => !t.doneAt);
  const done = tasks.filter((t) => t.doneAt);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--border)] bg-white p-3">
        <div className="text-xs text-slate-500 mb-2">Ajouter une tâche</div>
        <div className="flex flex-col gap-2">
          <input
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") add();
            }}
            placeholder="Ex: rendre dossier méthodo"
            className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-[15px] outline-none focus:border-[var(--primary)]"
          />
          <div className="flex items-center gap-2">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as Task["priority"])}
              className="rounded-lg border border-[var(--border)] bg-white px-2 py-2 text-sm"
            >
              <option value="P1">P1 — Urgent</option>
              <option value="P2">P2 — Important</option>
              <option value="P3">P3 — Optionnel</option>
            </select>
            <button
              type="button"
              onClick={add}
              disabled={busy || !newText.trim()}
              className="ml-auto inline-flex h-10 items-center px-4 rounded-lg bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary-hover)] disabled:opacity-50"
            >
              + Ajouter
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1">Couleur :</span>
            {TASK_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setNewColor(c.value)}
                title={c.label}
                aria-label={c.label}
                className={`h-6 w-6 rounded-full border-2 transition ${newColor === c.value ? "border-slate-800" : "border-transparent hover:border-slate-300"}`}
                style={{ background: c.value }}
              />
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs text-slate-500 mb-2">
          Mes tâches à faire ({active.length})
        </div>
        {loading ? (
          <div className="text-sm text-slate-400">Chargement…</div>
        ) : active.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] bg-slate-50 p-4 text-center text-sm text-slate-500">
            Aucune tâche active. Ajoute-en une ci-dessus.
          </div>
        ) : (
          <ul className="space-y-2">
            {active.map((t) => {
              const ec = t.color ?? PRIORITY_COLOR[t.priority];
              return (
              <li
                key={t.id}
                className="flex items-start gap-3 rounded-xl border border-l-4 border-[var(--border)] bg-white p-3"
                style={{ borderLeftColor: ec }}
              >
                <button
                  type="button"
                  onClick={() => toggleDone(t)}
                  className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-300 hover:border-[var(--success)] flex-shrink-0"
                  aria-label="Marquer comme fait"
                >
                  <span className="sr-only">Cocher</span>
                </button>
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] text-slate-800">{t.text}</div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <select
                      value={t.priority}
                      onChange={(e) => changePriority(t, e.target.value as Task["priority"])}
                      className="rounded border border-[var(--border)] bg-white px-1.5 py-0.5 text-xs"
                      style={{ color: PRIORITY_COLOR[t.priority] }}
                    >
                      <option value="P1">P1</option>
                      <option value="P2">P2</option>
                      <option value="P3">P3</option>
                    </select>
                    <span className="text-xs text-slate-400">
                      ajoutée {new Date(t.createdAt).toLocaleDateString("fr-CH", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {TASK_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => changeColor(t, c.value)}
                        title={c.label}
                        aria-label={c.label}
                        className={`h-5 w-5 rounded-full border-2 transition ${ec === c.value ? "border-slate-800" : "border-transparent hover:border-slate-300"}`}
                        style={{ background: c.value }}
                      />
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeTask(t)}
                  className="text-xs text-slate-400 hover:text-red-600"
                  aria-label="Supprimer"
                >
                  ×
                </button>
              </li>
              );
            })}
          </ul>
        )}
      </div>

      {done.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowDone((s) => !s)}
            className="text-xs text-slate-500 hover:text-[var(--primary)]"
          >
            {showDone ? "▾" : "▸"} Tâches faites ({done.length})
          </button>
          {showDone && (
            <ul className="space-y-2 mt-2">
              {done.map((t) => (
                <li
                  key={t.id}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-slate-50 p-3 opacity-70"
                >
                  <button
                    type="button"
                    onClick={() => toggleDone(t)}
                    className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--success)] text-white flex-shrink-0"
                    aria-label="Décocher"
                  >
                    ✓
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] text-slate-600 line-through">{t.text}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Faite le {t.doneAt && new Date(t.doneAt).toLocaleDateString("fr-CH", { day: "numeric", month: "short" })}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
