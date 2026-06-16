"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Item } from "@/content/types";

// step_break est un marqueur structurel interne (contenu codé en dur), pas
// proposé dans l'éditeur d'exercices personnalisés.
type SpecItem = Exclude<Item, { kind: "step_break" }>;

type Spec = {
  title: string;
  theme: string;
  duration: string;
  objective: string;
  rationale: string;
  introItems: SpecItem[];
  coreItems: SpecItem[];
  featuredForHome: boolean;
};

const KIND_LABELS: Record<SpecItem["kind"], string> = {
  info: "Bloc d'info / texte",
  text: "Question texte libre",
  likert: "Échelle Likert",
  checkbox: "Question à choix",
  radio: "Question à choix (un seul)",
  audio: "Audio à écouter",
  two_axis: "Outil deux axes",
  pomodoro_timer: "Minuteur Pomodoro",
  contract_form: "Formulaire contrat",
  task_list: "Liste de tâches",
};

function emptyItem(kind: SpecItem["kind"], key: string): SpecItem {
  switch (kind) {
    case "info":
      return { kind: "info", key, body: "" };
    case "text":
      return { kind: "text", key, prompt: "", rows: 3 };
    case "likert":
      return { kind: "likert", key, prompt: "", scale: 4, labels: ["Pas du tout", "Énormément"] };
    case "checkbox":
      return { kind: "checkbox", key, prompt: "", options: [], multiple: true };
    case "radio":
      return { kind: "radio", key, prompt: "", options: [] };
    case "audio":
      return { kind: "audio", key, title: "", audioKey: "" };
    case "two_axis":
      return {
        kind: "two_axis",
        key,
        prompt: "",
        xLabel: ["", ""],
        yLabel: ["", ""],
        items: [],
      };
    case "pomodoro_timer":
      return { kind: "pomodoro_timer", key, durationMin: 25, breakMin: 5 };
    case "contract_form":
      return { kind: "contract_form", key };
    case "task_list":
      return { kind: "task_list", key };
  }
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

const PROFILE_KEYS = ["camille", "alex", "sarah", "julien", "thomas"];

export function CustomExerciseForm({
  initialKey = "",
  initialSpec,
  initialProfileKeys = [],
  initialFeatured = true,
  initialEnabled = true,
  isEdit = false,
}: {
  initialKey?: string;
  initialSpec?: Spec;
  initialProfileKeys?: string[];
  initialFeatured?: boolean;
  initialEnabled?: boolean;
  isEdit?: boolean;
}) {
  const router = useRouter();
  const [key, setKey] = useState(initialKey);
  const [spec, setSpec] = useState<Spec>(
    initialSpec ?? {
      title: "",
      theme: "#4A6B7C",
      duration: "",
      objective: "",
      rationale: "",
      introItems: [],
      coreItems: [],
      featuredForHome: true,
    },
  );
  const [profileKeys, setProfileKeys] = useState<string[]>(initialProfileKeys);
  const [featured, setFeatured] = useState(initialFeatured);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const updateSpec = (patch: Partial<Spec>) => setSpec((s) => ({ ...s, ...patch }));

  const updateItem = (section: "intro" | "core", idx: number, patch: Partial<SpecItem>) => {
    setSpec((s) => {
      const list = section === "intro" ? [...s.introItems] : [...s.coreItems];
      list[idx] = { ...list[idx], ...patch } as SpecItem;
      return section === "intro" ? { ...s, introItems: list } : { ...s, coreItems: list };
    });
  };

  const addItem = (section: "intro" | "core", kind: SpecItem["kind"]) => {
    setSpec((s) => {
      const list = section === "intro" ? s.introItems : s.coreItems;
      const itemKey = `${section}_${kind}_${list.length + 1}`;
      const newItem = emptyItem(kind, itemKey);
      const newList = [...list, newItem];
      return section === "intro" ? { ...s, introItems: newList } : { ...s, coreItems: newList };
    });
  };

  const removeItem = (section: "intro" | "core", idx: number) => {
    setSpec((s) => {
      const list = section === "intro" ? [...s.introItems] : [...s.coreItems];
      list.splice(idx, 1);
      return section === "intro" ? { ...s, introItems: list } : { ...s, coreItems: list };
    });
  };

  const moveItem = (section: "intro" | "core", idx: number, dir: -1 | 1) => {
    setSpec((s) => {
      const list = section === "intro" ? [...s.introItems] : [...s.coreItems];
      const j = idx + dir;
      if (j < 0 || j >= list.length) return s;
      [list[idx], list[j]] = [list[j], list[idx]];
      return section === "intro" ? { ...s, introItems: list } : { ...s, coreItems: list };
    });
  };

  const submit = async () => {
    setErr(null);
    if (!key || !/^[a-z][a-z0-9_]{2,40}$/.test(key)) {
      setErr("Clé invalide (a-z 0-9 _, 3-40, commence par lettre).");
      return;
    }
    if (!spec.title.trim()) {
      setErr("Titre requis.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/admin/api/custom-exercise${isEdit ? `/${initialKey}` : ""}`, {
        method: isEdit ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, spec, profileKeys, featured, enabled }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `HTTP ${res.status}`);
      }
      router.push("/admin/content/custom");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`Supprimer l'exercice « ${initialKey} » ? Cette action est irréversible.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/admin/api/custom-exercise/${initialKey}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      router.push("/admin/content/custom");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <section className="rounded-2xl border border-[var(--border)] bg-white p-4 space-y-3">
        <h2 className="text-sm font-medium text-slate-700">Identifiant + métadonnées</h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Clé (URL safe)</label>
            <input
              value={key}
              disabled={isEdit}
              onChange={(e) => setKey(e.target.value)}
              onBlur={(e) => !isEdit && setKey(slugify(e.target.value))}
              className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-mono outline-none focus:border-[var(--primary)] disabled:opacity-50"
              placeholder="mon_exercice"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Couleur thème</label>
            <input
              type="color"
              value={spec.theme}
              onChange={(e) => updateSpec({ theme: e.target.value })}
              className="h-10 w-full rounded-lg border border-[var(--border)]"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Titre</label>
          <input
            value={spec.title}
            onChange={(e) => updateSpec({ title: e.target.value })}
            className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Durée (texte court, ex « 5 min »)</label>
          <input
            value={spec.duration}
            onChange={(e) => updateSpec({ duration: e.target.value })}
            className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Objectif</label>
          <textarea
            value={spec.objective}
            onChange={(e) => updateSpec({ objective: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">En quoi ça aide</label>
          <textarea
            value={spec.rationale}
            onChange={(e) => updateSpec({ rationale: e.target.value })}
            rows={3}
            className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">Profils qui voient cet exercice</label>
          <div className="flex flex-wrap gap-2">
            {PROFILE_KEYS.map((pk) => (
              <label key={pk} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 cursor-pointer text-sm ${profileKeys.includes(pk) ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white"}`}>
                <input
                  type="checkbox"
                  checked={profileKeys.includes(pk)}
                  onChange={(e) => {
                    setProfileKeys((p) => e.target.checked ? [...p, pk] : p.filter((x) => x !== pk));
                  }}
                  className="sr-only"
                />
                {pk}
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-6">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Mis en avant sur l'accueil
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            Activé
          </label>
        </div>
      </section>

      <SectionEditor
        title="Items d'introduction (vue première fois)"
        section="intro"
        items={spec.introItems}
        onUpdate={(i, p) => updateItem("intro", i, p)}
        onRemove={(i) => removeItem("intro", i)}
        onMove={(i, d) => moveItem("intro", i, d)}
        onAdd={(k) => addItem("intro", k)}
      />

      <SectionEditor
        title="Items de pratique (répétés à chaque fois)"
        section="core"
        items={spec.coreItems}
        onUpdate={(i, p) => updateItem("core", i, p)}
        onRemove={(i) => removeItem("core", i)}
        onMove={(i, d) => moveItem("core", i, d)}
        onAdd={(k) => addItem("core", k)}
      />

      {err && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">{err}</div>}

      <div className="sticky bottom-4 bg-[var(--bg)]/95 backdrop-blur py-3 flex gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] shadow-lg disabled:opacity-50"
        >
          {busy ? "Enregistrement…" : isEdit ? "Mettre à jour" : "Créer l'exercice"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-white border border-red-300 px-4 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
}

function SectionEditor({
  title,
  section,
  items,
  onUpdate,
  onRemove,
  onMove,
  onAdd,
}: {
  title: string;
  section: "intro" | "core";
  items: SpecItem[];
  onUpdate: (idx: number, patch: Partial<SpecItem>) => void;
  onRemove: (idx: number) => void;
  onMove: (idx: number, dir: -1 | 1) => void;
  onAdd: (kind: SpecItem["kind"]) => void;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-white p-4">
      <h2 className="text-sm font-medium text-slate-700 mb-3">{title}</h2>
      <div className="space-y-3">
        {items.length === 0 && <div className="text-sm text-slate-400 italic">Aucun item. Ajoutes-en un ci-dessous.</div>}
        {items.map((it, i) => (
          <div key={i} className="rounded-xl border border-[var(--border)] bg-slate-50 p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-mono text-slate-500">
                {KIND_LABELS[it.kind]} · <input
                  value={it.key}
                  onChange={(e) => onUpdate(i, { key: e.target.value.replace(/[^a-z0-9_]/gi, "_") } as Partial<SpecItem>)}
                  className="inline w-32 rounded border border-[var(--border)] bg-white px-1.5 py-0.5 text-xs font-mono"
                />
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => onMove(i, -1)} className="h-7 w-7 rounded text-xs text-slate-500 hover:bg-slate-200" disabled={i === 0}>↑</button>
                <button type="button" onClick={() => onMove(i, 1)} className="h-7 w-7 rounded text-xs text-slate-500 hover:bg-slate-200" disabled={i === items.length - 1}>↓</button>
                <button type="button" onClick={() => onRemove(i)} className="h-7 w-7 rounded text-xs text-red-600 hover:bg-red-100">×</button>
              </div>
            </div>
            <ItemFieldsEditor item={it} onUpdate={(p) => onUpdate(i, p)} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-xs text-slate-500 self-center">Ajouter :</span>
        {Object.entries(KIND_LABELS)
          .filter(([k]) => k !== "contract_form")
          .map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => onAdd(k as SpecItem["kind"])}
              className="inline-flex h-8 items-center px-3 rounded-lg border border-[var(--border)] bg-white text-xs text-slate-700 hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              + {label}
            </button>
          ))}
      </div>
    </section>
  );
}

function ItemFieldsEditor({ item, onUpdate }: { item: SpecItem; onUpdate: (p: Partial<SpecItem>) => void }) {
  if (item.kind === "info") {
    return (
      <>
        <Field label="Titre (optionnel)" value={item.title ?? ""} onChange={(v) => onUpdate({ title: v } as Partial<SpecItem>)} />
        <Field label="Texte" value={item.body} onChange={(v) => onUpdate({ body: v } as Partial<SpecItem>)} rows={4} />
      </>
    );
  }
  if (item.kind === "text") {
    return (
      <>
        <Field label="Question" value={item.prompt} onChange={(v) => onUpdate({ prompt: v } as Partial<SpecItem>)} rows={2} />
        <Field label="Placeholder (optionnel)" value={item.placeholder ?? ""} onChange={(v) => onUpdate({ placeholder: v } as Partial<SpecItem>)} />
        <NumberField label="Hauteur (lignes)" value={item.rows ?? 3} onChange={(v) => onUpdate({ rows: v } as Partial<SpecItem>)} />
      </>
    );
  }
  if (item.kind === "likert") {
    return (
      <>
        <Field label="Question" value={item.prompt} onChange={(v) => onUpdate({ prompt: v } as Partial<SpecItem>)} rows={2} />
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Échelle</label>
            <select
              value={item.scale}
              onChange={(e) => onUpdate({ scale: Number(e.target.value) as 4 | 5 } as Partial<SpecItem>)}
              className="w-full rounded-lg border border-[var(--border)] bg-white px-2 py-2 text-sm"
            >
              <option value={4}>1 — 4</option>
              <option value={5}>1 — 5</option>
            </select>
          </div>
          <Field label="Label min" value={item.labels[0]} onChange={(v) => onUpdate({ labels: [v, item.labels[1]] } as Partial<SpecItem>)} />
          <Field label="Label max" value={item.labels[1]} onChange={(v) => onUpdate({ labels: [item.labels[0], v] } as Partial<SpecItem>)} />
        </div>
      </>
    );
  }
  if (item.kind === "checkbox" || item.kind === "radio") {
    const isCheckbox = item.kind === "checkbox";
    return (
      <>
        <Field label="Question" value={item.prompt} onChange={(v) => onUpdate({ prompt: v } as Partial<SpecItem>)} rows={2} />
        {isCheckbox && (
          <div className="flex gap-4 my-2">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.multiple !== false}
                onChange={(e) => onUpdate({ multiple: e.target.checked } as Partial<SpecItem>)}
              />
              Plusieurs réponses possibles
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!item.allowOther}
                onChange={(e) => onUpdate({ allowOther: e.target.checked } as Partial<SpecItem>)}
              />
              Permettre « Autre »
            </label>
          </div>
        )}
        <OptionsEditor options={item.options} onUpdate={(opts) => onUpdate({ options: opts } as Partial<SpecItem>)} />
      </>
    );
  }
  if (item.kind === "audio") {
    return (
      <>
        <Field label="Titre" value={item.title} onChange={(v) => onUpdate({ title: v } as Partial<SpecItem>)} />
        <Field label="Clé audio (référence MP3 importé)" value={item.audioKey} onChange={(v) => onUpdate({ audioKey: v.replace(/[^a-z0-9_]/gi, "_") } as Partial<SpecItem>)} />
        <NumberField label="Durée (secondes, optionnel)" value={item.durationS ?? 0} onChange={(v) => onUpdate({ durationS: v } as Partial<SpecItem>)} />
        <Field label="Texte sous le lecteur (script)" value={item.body ?? ""} onChange={(v) => onUpdate({ body: v } as Partial<SpecItem>)} rows={5} />
      </>
    );
  }
  if (item.kind === "pomodoro_timer") {
    return (
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Durée focus (min)" value={item.durationMin ?? 25} onChange={(v) => onUpdate({ durationMin: v } as Partial<SpecItem>)} />
        <NumberField label="Pause (min)" value={item.breakMin ?? 5} onChange={(v) => onUpdate({ breakMin: v } as Partial<SpecItem>)} />
      </div>
    );
  }
  if (item.kind === "two_axis") {
    return <div className="text-xs text-slate-500 italic">Configuration deux-axes : à venir.</div>;
  }
  return null;
}

function Field({ label, value, onChange, rows }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <div className="mb-2">
      <label className="block text-xs text-slate-500 mb-1">{label}</label>
      {rows && rows > 1 ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
        />
      )}
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="mb-2">
      <label className="block text-xs text-slate-500 mb-1">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10) || 0)}
        className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
      />
    </div>
  );
}

function OptionsEditor({ options, onUpdate }: { options: { value: string; label: string }[]; onUpdate: (opts: { value: string; label: string }[]) => void }) {
  const add = () => {
    const value = `opt_${options.length + 1}`;
    onUpdate([...options, { value, label: "" }]);
  };
  const update = (i: number, patch: Partial<{ value: string; label: string }>) => {
    const next = [...options];
    next[i] = { ...next[i], ...patch };
    onUpdate(next);
  };
  const remove = (i: number) => {
    const next = [...options];
    next.splice(i, 1);
    onUpdate(next);
  };
  return (
    <div className="my-2">
      <div className="text-xs text-slate-500 mb-1">Options</div>
      <div className="space-y-1">
        {options.map((o, i) => (
          <div key={i} className="grid grid-cols-[120px_1fr_30px] gap-2 items-center">
            <input
              value={o.value}
              onChange={(e) => update(i, { value: e.target.value.replace(/[^a-z0-9_]/gi, "_") })}
              placeholder="id"
              className="rounded border border-[var(--border)] bg-white px-2 py-1 text-xs font-mono"
            />
            <input
              value={o.label}
              onChange={(e) => update(i, { label: e.target.value })}
              placeholder="Libellé affiché"
              className="rounded border border-[var(--border)] bg-white px-2 py-1 text-xs"
            />
            <button type="button" onClick={() => remove(i)} className="text-xs text-red-600 hover:bg-red-50 rounded">×</button>
          </div>
        ))}
      </div>
      <button type="button" onClick={add} className="mt-2 text-xs text-[var(--primary)] hover:underline">+ Ajouter option</button>
    </div>
  );
}
