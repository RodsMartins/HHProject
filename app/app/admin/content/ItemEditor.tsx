import type { Item } from "@/content/types";
import { OverrideField } from "@/components/admin/OverrideField";
import { fieldName } from "@/lib/save-overrides";

function BoolOverrideField({
  scope,
  scopeKey,
  field,
  label,
  defaultValue,
  currentValue,
}: {
  scope: string;
  scopeKey: string;
  field: string;
  label: string;
  defaultValue: boolean;
  currentValue: boolean;
}) {
  const overridden = currentValue !== defaultValue;
  const name = fieldName(scope, scopeKey, field, String(defaultValue));
  return (
    <div className="mb-3">
      <div className="flex items-baseline justify-between mb-1">
        <label className="text-xs text-slate-500">{label}</label>
        {overridden && <span className="text-[10px] text-amber-600 font-medium">modifié</span>}
      </div>
      <select
        name={name}
        defaultValue={String(currentValue)}
        className={`w-full rounded-lg border px-3 py-2 text-[14px] outline-none focus:border-[var(--primary)] ${overridden ? "border-amber-300 bg-amber-50" : "border-[var(--border)] bg-white"}`}
      >
        <option value="true">Oui — plusieurs réponses</option>
        <option value="false">Non — une seule réponse</option>
      </select>
      {overridden && (
        <div className="mt-1 text-[11px] text-slate-400 italic">
          Défaut : {defaultValue ? "Oui" : "Non"}
        </div>
      )}
    </div>
  );
}

export function ItemEditor({
  item,
  defaultItem,
  scopeKey,
}: {
  item: Item;
  defaultItem: Item;
  scopeKey: string;
}) {
  return (
    <div className="text-sm">
      <div className="text-[11px] uppercase tracking-wide text-slate-400 font-mono mb-1">
        {item.kind} · {item.key}
      </div>
      <ItemFields item={item} defaultItem={defaultItem} scopeKey={scopeKey} />
    </div>
  );
}

function ItemFields({
  item,
  defaultItem,
  scopeKey,
}: {
  item: Item;
  defaultItem: Item;
  scopeKey: string;
}) {
  if (item.kind === "info" && defaultItem.kind === "info") {
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="title" label="Titre" defaultValue={defaultItem.title ?? ""} currentValue={item.title ?? ""} />
        <OverrideField scope="item" scopeKey={scopeKey} field="body" label="Texte" defaultValue={defaultItem.body} currentValue={item.body} rows={4} />
      </>
    );
  }
  if (item.kind === "likert" && defaultItem.kind === "likert") {
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="prompt" label="Question" defaultValue={defaultItem.prompt} currentValue={item.prompt} rows={2} />
        <div className="grid grid-cols-2 gap-3">
          <OverrideField scope="item" scopeKey={scopeKey} field="labels.0" label="Étiquette min" defaultValue={defaultItem.labels[0]} currentValue={item.labels[0]} />
          <OverrideField scope="item" scopeKey={scopeKey} field="labels.1" label="Étiquette max" defaultValue={defaultItem.labels[1]} currentValue={item.labels[1]} />
        </div>
      </>
    );
  }
  if (item.kind === "checkbox" && defaultItem.kind === "checkbox") {
    const defaultMultiple = defaultItem.multiple !== false;
    const currentMultiple = item.multiple !== false;
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="prompt" label="Question" defaultValue={defaultItem.prompt} currentValue={item.prompt} rows={2} />
        <BoolOverrideField
          scope="item"
          scopeKey={scopeKey}
          field="multiple"
          label="Plusieurs réponses possibles"
          defaultValue={defaultMultiple}
          currentValue={currentMultiple}
        />
        <div className="mt-2">
          <div className="text-xs text-slate-500 mb-1">Options (les identifiants restent fixes) :</div>
          {item.options.map((opt, i) => {
            const def = defaultItem.options[i];
            return (
              <div key={opt.value} className="grid grid-cols-[120px_1fr] gap-2 items-start mb-2">
                <div className="text-xs text-slate-400 font-mono pt-2">{opt.value}</div>
                <OverrideField
                  scope="item"
                  scopeKey={scopeKey}
                  field={`option.${opt.value}`}
                  label="Libellé"
                  defaultValue={def?.label ?? ""}
                  currentValue={opt.label}
                />
              </div>
            );
          })}
        </div>
      </>
    );
  }
  if (item.kind === "radio" && defaultItem.kind === "radio") {
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="prompt" label="Question" defaultValue={defaultItem.prompt} currentValue={item.prompt} rows={2} />
        <div className="mt-2">
          <div className="text-xs text-slate-500 mb-1">Options (les identifiants restent fixes) :</div>
          {item.options.map((opt, i) => {
            const def = defaultItem.options[i];
            return (
              <div key={opt.value} className="grid grid-cols-[120px_1fr] gap-2 items-start mb-2">
                <div className="text-xs text-slate-400 font-mono pt-2">{opt.value}</div>
                <OverrideField
                  scope="item"
                  scopeKey={scopeKey}
                  field={`option.${opt.value}`}
                  label="Libellé"
                  defaultValue={def?.label ?? ""}
                  currentValue={opt.label}
                />
              </div>
            );
          })}
        </div>
      </>
    );
  }
  if (item.kind === "text" && defaultItem.kind === "text") {
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="prompt" label="Question" defaultValue={defaultItem.prompt} currentValue={item.prompt} rows={2} />
        <OverrideField scope="item" scopeKey={scopeKey} field="placeholder" label="Placeholder" defaultValue={defaultItem.placeholder ?? ""} currentValue={item.placeholder ?? ""} />
      </>
    );
  }
  if (item.kind === "audio" && defaultItem.kind === "audio") {
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="title" label="Titre audio" defaultValue={defaultItem.title} currentValue={item.title} />
        <OverrideField scope="item" scopeKey={scopeKey} field="body" label="Texte sous le lecteur (script)" defaultValue={defaultItem.body ?? ""} currentValue={item.body ?? ""} rows={6} />
        <div className="text-[11px] text-slate-400 mt-1">
          Clé audio : <span className="font-mono">{item.audioKey}</span> (importez le MP3 dans Audios)
        </div>
      </>
    );
  }
  if (item.kind === "pomodoro_timer" || item.kind === "contract_form") {
    return <div className="text-xs text-slate-400 italic">Widget interactif — pas de texte à modifier.</div>;
  }
  if (item.kind === "two_axis" && defaultItem.kind === "two_axis") {
    return (
      <>
        <OverrideField scope="item" scopeKey={scopeKey} field="prompt" label="Question" defaultValue={defaultItem.prompt} currentValue={item.prompt} rows={2} />
        <div className="grid grid-cols-2 gap-3">
          <OverrideField scope="item" scopeKey={scopeKey} field="xLabel.0" label="Axe X gauche" defaultValue={defaultItem.xLabel[0]} currentValue={item.xLabel[0]} />
          <OverrideField scope="item" scopeKey={scopeKey} field="xLabel.1" label="Axe X droite" defaultValue={defaultItem.xLabel[1]} currentValue={item.xLabel[1]} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <OverrideField scope="item" scopeKey={scopeKey} field="yLabel.0" label="Axe Y bas" defaultValue={defaultItem.yLabel[0]} currentValue={item.yLabel[0]} />
          <OverrideField scope="item" scopeKey={scopeKey} field="yLabel.1" label="Axe Y haut" defaultValue={defaultItem.yLabel[1]} currentValue={item.yLabel[1]} />
        </div>
        <div className="mt-2">
          <div className="text-xs text-slate-500 mb-1">Actions à placer :</div>
          {item.items.map((it, i) => {
            const def = defaultItem.items[i];
            return (
              <div key={it.id} className="grid grid-cols-[120px_1fr] gap-2 items-start mb-2">
                <div className="text-xs text-slate-400 font-mono pt-2">{it.id}</div>
                <OverrideField
                  scope="item"
                  scopeKey={scopeKey}
                  field={`option.${it.id}`}
                  label="Libellé"
                  defaultValue={def?.label ?? ""}
                  currentValue={it.label}
                />
              </div>
            );
          })}
        </div>
      </>
    );
  }
  return null;
}
